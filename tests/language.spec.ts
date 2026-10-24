import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("language switch translates content, persists and renders on the server", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await expect(page.locator("h1")).toContainText("Membangun masa depan");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toContainText("Powering a smarter,");
  await expect(
    page.getByRole("link", { name: "Explore Solar Solutions", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto("/solar-energy");
  await expect(
    page.getByRole("heading", { name: "Different needs. Different designs." }),
  ).toBeVisible();
  await page.goto("/insights/memahami-kebutuhan-solar");
  await expect(page.locator("h1")).toHaveText(
    "Before choosing panels, understand your energy needs.",
  );
  await expect(
    page.getByRole("heading", { name: "Start with the appliances you use" }),
  ).toBeVisible();
  const html = await (await context.request.get("/about")).text();
  expect(html).toContain('lang="en"');
  expect(html).toContain("Making technology");
  await page
    .getByRole("button", { name: "Bahasa Indonesia", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText(
    "Sebelum memilih panel, pahami kebutuhan energi Anda.",
  );
  expect(errors).toEqual([]);
});
test("language change preserves form fields, step, selection and consent", async ({
  page,
}) => {
  await page.goto("/contact?service=general");
  await page.locator("#location").fill("Bandung");
  await page.locator("#timeline").selectOption("Masih eksplorasi");
  await page.locator("#request").fill("Testing bilingual form only.");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("#location")).toHaveValue("Bandung");
  await expect(page.locator("#timeline")).toHaveValue("Masih eksplorasi");
  await expect(page.locator("#timeline option:checked")).toHaveText(
    "Still exploring",
  );
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "How can we reach you?" }),
  ).toBeVisible();
  await page.locator("#name").fill("Language Test");
  await page.locator("#email").fill("bad-email");
  await page.locator("#phone").fill("081234567890");
  await page.locator("#consent").check();
  await page.getByRole("button", { name: "Create Summary" }).click();
  await expect(page.locator("#email-error")).toHaveText(
    "Enter a valid email address.",
  );
  await page.getByRole("button", { name: "Bahasa Indonesia" }).click();
  await expect(page.locator("#name")).toHaveValue("Language Test");
  await expect(page.locator("#consent")).toBeChecked();
  await expect(page.locator("#email-error")).toHaveText(
    "Masukkan alamat email yang valid.",
  );
  await page.locator("#email").fill("test@example.com");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByRole("button", { name: "Create Summary" }).click();
  await expect(
    page.getByRole("heading", { name: "Your summary is ready." }),
  ).toBeVisible();
  await expect(page.locator(".submit-status")).toContainText(
    "It has not been sent",
  );
});
for (const width of [360, 390, 768, 1024, 1280, 1440])
  test(`English pages fit ${width}px`, async ({ page, context }) => {
    await context.addCookies([
      { name: "aeternova-locale", value: "en", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/solar-energy",
      "/custom-iot",
      "/about",
      "/projects",
      "/insights",
      "/contact",
      "/privacy-policy",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route,
      ).toBe(true);
    }
  });
test("English mobile menu and accessible controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
