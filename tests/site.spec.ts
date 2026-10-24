import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const routes = [
  "/",
  "/solar-energy",
  "/custom-iot",
  "/about",
  "/projects",
  "/insights",
  "/insights/memahami-kebutuhan-solar",
  "/contact",
  "/privacy-policy",
];
for (const width of [360, 390, 768, 1024, 1280, 1440]) {
  test(`routes render without overflow at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const r = await page.goto(route);
      expect(r?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route,
      ).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}
test("mobile menu, keyboard and energy diagram", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Buka navigasi" });
  await toggle.click();
  await expect(
    page.getByRole("navigation", { name: "Navigasi seluler" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await page.getByRole("button", { name: "Monitoring", exact: true }).click();
  await expect(page.locator("#energy-description")).toContainText(
    "Visibilitas",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await page.locator("video").count()).toBe(0);
});
test("shareable filters and honest missing project", async ({ page }) => {
  await page.goto("/projects");
  await page
    .getByRole("link", { name: "IoT Kustom", exact: true })
    .filter({ has: page.locator("svg") })
    .count();
  await page
    .locator(".chips")
    .getByRole("link", { name: "IoT Kustom" })
    .click();
  await expect(page).toHaveURL(/category=Custom/);
  await expect(
    page.getByRole("heading", {
      name: "Dokumentasi IoT Kustom belum tersedia.",
    }),
  ).toBeVisible();
  const r = await page.goto("/projects/not-a-real-project");
  expect(r?.status()).toBe(404);
  await page.goto("/insights?category=Solar%20101");
  await expect(page.locator(".insight-card")).toHaveCount(2);
});
test("form validation, failure recovery and preview download", async ({
  page,
}) => {
  await page.goto("/contact?service=general");
  await page.getByRole("button", { name: "Lanjutkan" }).click();
  await expect(page.locator("#location-error")).toBeVisible();
  await expect(page.locator("#location")).toBeFocused();
  await page.locator("#location").fill("Bandung");
  await page.locator("#timeline").selectOption("Masih eksplorasi");
  await page
    .locator("#request")
    .fill("Contoh pengujian form, bukan lead nyata.");
  await page.getByRole("button", { name: "Lanjutkan" }).click();
  await page.locator("#name").fill("Pengujian Website");
  await page.locator("#email").fill("invalid");
  await page.locator("#phone").fill("081234567890");
  await page.getByRole("button", { name: "Buat Ringkasan" }).click();
  await expect(page.locator("#email-error")).toBeVisible();
  await page.locator("#email").fill("test@example.com");
  await page.locator("#consent").check();
  await page.route("**/api/leads", (r) =>
    r.fulfill({
      status: 502,
      contentType: "application/json",
      body: JSON.stringify({ message: "Pengujian koneksi gagal. Coba lagi." }),
    }),
  );
  await page.getByRole("button", { name: "Buat Ringkasan" }).click();
  await expect(page.locator(".submit-status.error")).toContainText("Coba lagi");
  await expect(page.locator("#email")).toHaveValue("test@example.com");
  await page.unroute("**/api/leads");
  await page.waitForTimeout(1600); // Exceed the intentional anti-bot minimum.
  await page.getByRole("button", { name: "Buat Ringkasan" }).click();
  await expect(
    page.getByRole("heading", { name: "Ringkasan siap." }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Belum dikirim");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Unduh Ringkasan" }).click();
  expect((await download).suggestedFilename()).toBe(
    "aeternova-assessment.json",
  );
});
test("server rejects invalid inputs and cross-origin submissions", async ({
  request,
}) => {
  let r = await request.post("/api/leads", {
    data: { service: "solar", data: {}, consent: false },
  });
  expect(r.status()).toBe(422);
  r = await request.post("/api/leads", {
    headers: { Origin: "https://untrusted.example" },
    data: {},
  });
  expect(r.status()).toBe(403);
  r = await request.post("/api/leads", {
    data: { service: "__proto__", data: {} },
  });
  expect(r.status()).toBe(400);
});
for (const route of [
  "/",
  "/contact",
  "/solar-energy",
  "/custom-iot",
  "/insights",
  "/privacy-policy",
])
  test(`accessibility ${route}`, async ({ page }) => {
    await page.goto(route);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
  });
test("all internal linked destinations respond", async ({ page, request }) => {
  await page.goto("/");
  const links = await page
    .locator('a[href^="/"]')
    .evaluateAll((els) => [
      ...new Set(
        els.map((el) => el.getAttribute("href")!.split("#")[0]).filter(Boolean),
      ),
    ]);
  for (const href of links) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});
