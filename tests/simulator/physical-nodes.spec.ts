import { test, expect } from "@playwright/test";
import demo from "../../docs/simulator/CUSTOM_NODE_EXAMPLE.json" with { type: "json" };
test.use({
  baseURL: process.env.SIMULATOR_TEST_URL || "http://localhost:3001",
  viewport: { width: 1500, height: 1000 },
});
test("device status follows connected power, switch and breaker; anchors align with artwork", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/simulator");
  await page.locator('input[type="file"]').setInputFiles({
    name: "demo.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(demo)),
  });
  await page
    .getByRole("button", { name: "Replace canvas", exact: true })
    .click();
  await expect(page.locator(".physical-node")).toHaveCount(6);
  await page.getByRole("button", { name: "2D artwork", exact: true }).click();
  await page.getByRole("button", { name: "Fit canvas", exact: true }).click();
  const fan = page.locator('.canvas-node[data-id="fan"]');
  const lamp = page.locator('.canvas-node[data-id="lamp"]');
  await expect(fan.locator(".status-powered")).toHaveCount(1);
  await expect(lamp.locator(".status-powered")).toHaveCount(1);
  await expect(page.locator('.canvas-node[data-id="inverter"]')).toContainText(
    "55 / 1000 W",
  );
  const aligned = await fan.evaluate((node) => {
    const stage = node.querySelector(".device-stage")!.getBoundingClientRect();
    const handle = node
      .querySelector(".physical-handle")!
      .getBoundingClientRect();
    return {
      x: (handle.x + handle.width / 2 - stage.x) / stage.width,
      y: (handle.y + handle.height / 2 - stage.y) / stage.height,
    };
  });
  expect(aligned.x).toBeCloseTo(112 / 240, 2);
  expect(aligned.y).toBeCloseTo(148 / 180, 2);
  await fan.getByRole("switch").click();
  await expect(fan.locator(".status-powered")).toHaveCount(0);
  await expect(fan).toContainText("Switch off");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(fan.locator(".status-powered")).toHaveCount(1);
  await page
    .locator('.canvas-node[data-id="breaker"]')
    .getByRole("switch")
    .click();
  await expect(fan.locator(".status-powered")).toHaveCount(0);
  await expect(lamp.locator(".status-powered")).toHaveCount(0);
  await expect(fan).toContainText("Insufficient power");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(fan.locator(".status-powered")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(fan).toContainText("Powered");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.screenshot({
    path: "artifacts/interactive-devices.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
