import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import seed from "../../docs/simulator/SEED_EXAMPLE.json" with { type: "json" };
test.use({
  baseURL: process.env.SIMULATOR_TEST_URL || "http://localhost:3001",
  viewport: { width: 1440, height: 1000 },
});
test("guest builds, configures, connects, simulates, restores and exports a design", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/simulator");
  await expect(
    page.getByText("Opening your solar workspace…"),
  ).not.toBeVisible();
  await page
    .getByRole("button", { name: "Add Solar panel", exact: true })
    .click();
  await page.getByLabel("Quantity").fill("6");
  await page.getByRole("button", { name: "Apply changes" }).click();
  await expect(
    page.locator(".physical-node").getByText("6 × 550 W"),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Add Hybrid inverter", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Add Lithium battery", exact: true })
    .click();
  await page.getByRole("button", { name: "Add PLN grid", exact: true }).click();
  await page.getByLabel("Search components").fill("Lamp");
  await page.getByRole("button", { name: "Add Lamp", exact: true }).click();
  await page.getByLabel("Running power").fill("100");
  await page.getByRole("button", { name: "Apply changes" }).click();
  await page.getByText("Connect with selectors", { exact: true }).click();
  const connect = async (from: string, to: string) => {
    await page.getByLabel("Connection source").selectOption({ label: from });
    await page.getByLabel("Connection target").selectOption({ label: to });
    await page
      .getByRole("button", { name: "Connect components", exact: true })
      .click();
  };
  await connect("Solar panel · pv_out", "Lamp · ac");
  await expect(page.getByRole("status")).toContainText(
    "cannot connect directly",
  );
  await connect("Solar panel · pv_out", "Hybrid inverter · pv_in");
  await connect("Lithium battery · dc", "Hybrid inverter · battery");
  await connect("PLN grid · ac", "Hybrid inverter · grid");
  await connect("Hybrid inverter · ac_out", "Lamp · ac");
  await expect(page.locator(".react-flow__edge")).toHaveCount(4);
  await page
    .getByRole("button", { name: "Run simulation", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: /24-hour solar/ })).toBeVisible();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page
    .getByRole("button", { name: "Energy & costs", exact: true })
    .click();
  await expect(
    page.getByText("Estimated monthly savings", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Saved on this device", { exact: true }),
  ).toBeVisible();
  await page.waitForTimeout(800);
  await page.reload();
  await expect(page.locator(".react-flow__node")).toHaveCount(5);
  await expect(page.locator(".react-flow__edge")).toHaveCount(4);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Save your solar design" }),
  ).toBeVisible();
  await expect(
    page.getByText("Cloud accounts are not connected yet.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keep designing locally" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "JSON", exact: true }).click();
  expect((await download).suggestedFilename()).toBe(
    "aeternova-solar-design.json",
  );
  expect(errors).toEqual([]);
});
test("example, inspector validation, duplication, undo and redo", async ({
  page,
}) => {
  await page.goto("/simulator?example=family");
  await expect(page.locator(".react-flow__node")).toHaveCount(9);
  await page.getByRole("button", { name: "Fit canvas" }).click();
  await page
    .locator(".react-flow__node")
    .filter({ hasText: "10 kWh battery" })
    .click();
  await page.getByLabel("Minimum SOC").fill("1.5");
  await page.getByRole("button", { name: "Apply changes" }).click();
  await expect(
    page.locator("[role=alert]:not(#__next-route-announcer__)"),
  ).toBeVisible();
  await page.getByLabel("Minimum SOC").fill("0.3");
  await page.getByRole("button", { name: "Apply changes" }).click();
  await expect(
    page.locator("[role=alert]:not(#__next-route-announcer__)"),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Duplicate component" }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(10);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(9);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(10);
  await page.getByRole("button", { name: "Report", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Project report" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Component list" }),
  ).toBeVisible();
});
test("auto-design and explicit replacement", async ({ page }) => {
  await page.goto("/simulator");
  await page.getByRole("button", { name: "Auto-design", exact: true }).click();
  await page.getByRole("button", { name: "Calculate recommendation" }).click();
  await expect(page.locator(".auto-answer")).toContainText("kWp");
  await expect(
    page.getByRole("button", { name: "Use recommendation example" }),
  ).toBeDisabled();
  await page.getByRole("checkbox", { name: /Replace this canvas/ }).check();
  await page
    .getByRole("button", { name: "Use recommendation example" })
    .click();
  await expect(page.locator(".react-flow__node")).toHaveCount(9);
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Replace this canvas?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(9);
});
test("read-only shared snapshot disables edits and requires authentication to duplicate", async ({
  page,
}) => {
  const token = "a".repeat(48);
  await page.route(`**/api/share/${token}`, (r) =>
    r.fulfill({ json: { document: seed } }),
  );
  await page.goto(`/share/${token}`);
  await expect(page.getByText("READ ONLY", { exact: true })).toBeVisible();
  await expect(page.locator(".react-flow__node")).toHaveCount(8);
  await expect(
    page.getByRole("button", { name: "Save", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Add Solar panel", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("textbox", { name: "Project name" }),
  ).toHaveAttribute("readonly", "");
  await page.getByRole("button", { name: "Duplicate to edit" }).click();
  await expect(
    page.getByRole("dialog", { name: "Save your solar design" }),
  ).toBeVisible();
});
test("cloud unavailable and missing share errors stay honest", async ({
  page,
  request,
}) => {
  const r = await request.get("/api/projects");
  expect(r.status()).toBe(503);
  await page.goto("/share/" + "b".repeat(48));
  await expect(
    page.getByRole("heading", { name: "We could not open this design." }),
  ).toBeVisible();
  await expect(
    page.locator("[role=alert]:not(#__next-route-announcer__)"),
  ).toContainText("not configured");
  await page.goto("/account/projects");
  await expect(page.getByRole("status")).toContainText("not connected");
});
for (const width of [360, 390, 768, 1024, 1440])
  test(`simulator responsive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/examples",
      "/docs",
      "/account/projects",
      "/simulator?example=family",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route,
      ).toBe(true);
    }
    if (width <= 800) {
      await page.getByRole("button", { name: "library", exact: true }).click();
      await expect(page.getByLabel("Search components")).toBeVisible();
      await page
        .getByRole("button", { name: "inspector", exact: true })
        .click();
      await expect(
        page.getByRole("heading", { name: "System overview" }),
      ).toBeVisible();
      await page.getByRole("button", { name: "results", exact: true }).click();
      await expect(
        page.getByRole("slider", { name: "Simulation time" }),
      ).toBeVisible();
    }
  });
for (const route of ["/", "/simulator?example=family", "/docs"])
  test(`simulator accessibility ${route}`, async ({ page }) => {
    await page.goto(route);
    if (route.includes("simulator"))
      await expect(page.locator(".react-flow__node")).toHaveCount(9);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      result.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
  });

test("drag and drop, multiselect duplication, safe JSON replacement", async ({
  page,
}) => {
  await page.goto("/simulator");
  const panel = page.getByRole("button", {
    name: "Add Solar panel",
    exact: true,
  });
  await panel.dragTo(page.locator(".react-flow__pane"), {
    targetPosition: { x: 180, y: 120 },
  });
  await expect(page.locator(".react-flow__node")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Add Hybrid inverter", exact: true })
    .click();
  await page.getByRole("button", { name: "Fit canvas" }).click();
  await page
    .locator(".react-flow__node")
    .filter({ hasText: "Solar panel" })
    .click();
  await page
    .locator(".react-flow__node")
    .filter({ hasText: "Hybrid inverter" })
    .click({ modifiers: ["Shift"] });
  await expect(page.locator(".react-flow__node.selected")).toHaveCount(2);
  await page.keyboard.press("ControlOrMeta+d");
  await expect(page.locator(".react-flow__node")).toHaveCount(4);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"schemaVersion":99}'),
  });
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await input.setInputFiles({
    name: "seed.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(seed)),
  });
  await expect(
    page.getByRole("dialog", { name: "Replace this canvas?" }),
  ).toBeVisible();
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Replace canvas", exact: true })
    .click();
  await expect(page.locator(".react-flow__node")).toHaveCount(8);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
});
