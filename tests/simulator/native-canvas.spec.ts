import { test, expect } from "@playwright/test";
import demo from "../../docs/simulator/CUSTOM_NODE_EXAMPLE.json" with { type: "json" };
test.use({
  baseURL: process.env.SIMULATOR_TEST_URL || "http://localhost:3001",
  viewport: { width: 1500, height: 1000 },
  launchOptions: {
    args: [
      "--enable-webgl",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  },
});
test("native canvas renders WebGL models, edits wiring, moves nodes, and saves customization", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/simulator");
  await page.locator('input[type="file"]').setInputFiles({
    name: "demo.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(demo)),
  });
  await page
    .getByRole("button", { name: "Replace canvas", exact: true })
    .click();
  await expect(page.locator('[data-engine="aeternova"]')).toHaveCount(1);
  await expect(page.locator('[data-renderer="webgl"]')).toHaveCount(6);
  await expect(page.locator(".canvas-edge")).toHaveCount(5);
  await page.getByText("Canvas settings", { exact: true }).click();
  const before = await page
    .locator(".canvas-edge .cable-path")
    .first()
    .getAttribute("d");
  await page.getByLabel("Model angle", { exact: true }).fill("-24");
  await expect
    .poll(() =>
      page.locator(".canvas-edge .cable-path").first().getAttribute("d"),
    )
    .not.toBe(before);
  await page.getByLabel("Snap grid", { exact: true }).selectOption("8");
  await page.getByLabel("Canvas color", { exact: true }).fill("#eef4fa");
  await page.getByText("Canvas settings", { exact: true }).click();
  const node = page.locator('.canvas-node[data-id="battery"]');
  const old = await node.getAttribute("style");
  const caption = await node.locator(".physical-node-caption").boundingBox();
  await page.mouse.move(caption!.x + 20, caption!.y + 8);
  await page.mouse.down();
  await page.mouse.move(caption!.x + 85, caption!.y + 45, { steps: 6 });
  await page.mouse.up();
  await expect(node).not.toHaveAttribute("style", old!);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(node).toHaveAttribute("style", old!);
  const from = page.locator(
      '.canvas-node[data-id="grid"] [data-port="ac:ground"]',
    ),
    to = page.locator(
      '.canvas-node[data-id="inverter"] [data-port="grid:ground"]',
    );
  await from.click();
  await to.click();
  await expect(page.locator(".canvas-edge")).toHaveCount(6);
  await expect(from).toBeDisabled();
  await expect(to).toBeDisabled();
  const edge = page.locator(".canvas-edge").first();
  await edge.locator(".cable-hit").dispatchEvent("click");
  const grip = edge.locator(".cable-segment-grip").nth(1);
  const gripBox = await grip.boundingBox();
  const route = await edge.locator(".cable-path").getAttribute("d");
  await page.mouse.move(
    gripBox!.x + gripBox!.width / 2,
    gripBox!.y + gripBox!.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(gripBox!.x + 55, gripBox!.y + 35, { steps: 6 });
  await page.mouse.up();
  await expect(edge.locator(".cable-path")).not.toHaveAttribute("d", route!);
  await page.getByRole("button", { name: "2D artwork", exact: true }).click();
  await expect(page.locator('[data-renderer="webgl"]')).toHaveCount(0);
  await page
    .getByRole("button", { name: "3D components", exact: true })
    .click();
  await expect(page.locator('[data-renderer="webgl"]')).toHaveCount(6);
  await expect(
    page.getByText("Saved on this device", { exact: true }),
  ).toBeVisible();
  await page.waitForTimeout(1000);
  await page.reload();
  await expect(page.locator(".canvas-edge")).toHaveCount(6);
  await page.getByText("Canvas settings", { exact: true }).click();
  await expect(page.getByLabel("Model angle", { exact: true })).toHaveValue(
    "-24",
  );
  await expect(page.getByLabel("Snap grid", { exact: true })).toHaveValue("8");
  await page.screenshot({
    path: "artifacts/native-webgl-canvas.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
test("WebGL unavailable falls back to aligned, editable 2D artwork", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      type: string,
      ...args: unknown[]
    ) {
      if (
        type === "webgl" ||
        type === "webgl2" ||
        type === "experimental-webgl"
      )
        return null;
      return original.apply(this, [type, ...args] as Parameters<
        typeof original
      >);
    } as typeof original;
  });
  await page.goto("/simulator");
  await page
    .getByRole("button", { name: "Add Solar panel", exact: true })
    .click();
  await expect(
    page.getByText("WebGL unavailable · 2D artwork active", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".canvas-node .device-art")).toHaveCount(1);
  await expect(page.locator('[data-renderer="webgl"]')).toHaveCount(0);
  await expect(page.locator(".canvas-port")).toHaveCount(3);
});
