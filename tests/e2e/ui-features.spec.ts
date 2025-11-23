import { test, expect } from "@playwright/test";

test.describe("Theme Features", () => {
  test("should have theme toggle button in header", async ({ page }) => {
    await page.goto("/");

    const themeToggle = page.getByRole("button", { name: /toggle theme/i });
    await expect(themeToggle).toBeVisible();
  });

  test("should toggle between light and dark mode", async ({ page }) => {
    await page.goto("/");

    // Get the html element to check for dark class
    const html = page.locator("html");

    // Initially should be light mode (no dark class or system default)
    const themeToggle = page.getByRole("button", { name: /toggle theme/i });
    await expect(themeToggle).toBeVisible();

    // Click to toggle theme
    await themeToggle.click();

    // Wait for theme change
    await page.waitForTimeout(100);

    // Check that the theme changed (either dark class added or removed)
    const hasDarkClass = await html.evaluate((el) =>
      el.classList.contains("dark")
    );

    // Toggle again
    await themeToggle.click();
    await page.waitForTimeout(100);

    // Check that theme changed back
    const hasDarkClassAfter = await html.evaluate((el) =>
      el.classList.contains("dark")
    );

    // Themes should be different after toggling
    expect(hasDarkClass).not.toBe(hasDarkClassAfter);
  });

  test("should persist theme preference", async ({ page }) => {
    await page.goto("/");

    const themeToggle = page.getByRole("button", { name: /toggle theme/i });
    const html = page.locator("html");

    // Get initial state
    const initialIsDark = await html.evaluate((el) =>
      el.classList.contains("dark")
    );

    // Toggle theme
    await themeToggle.click();
    await page.waitForTimeout(100);

    // Verify theme changed
    const afterToggleIsDark = await html.evaluate((el) =>
      el.classList.contains("dark")
    );
    expect(afterToggleIsDark).not.toBe(initialIsDark);

    // Refresh the page
    await page.reload();
    await page.waitForTimeout(200);

    // Theme should be persisted
    const afterReloadIsDark = await html.evaluate((el) =>
      el.classList.contains("dark")
    );
    expect(afterReloadIsDark).toBe(afterToggleIsDark);
  });
});

test.describe("Landing Page", () => {
  test("should display hero section with title", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /seu produto saas/i })
    ).toBeVisible();
  });

  test("should display feature cards", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Mobile-first" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Auth Desacoplado" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Payments Flexível" })).toBeVisible();
  });

  test("should have responsive header with logo", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("link", { name: "SaaS Template" })).toBeVisible();
  });

  test("should display footer with credits", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText(/BuildZero SaaS Template/i)).toBeVisible();
    await expect(page.getByText(/shadcn\/ui/i)).toBeVisible();
  });
});

test.describe("Accessibility", () => {
  test("should have proper heading hierarchy", async ({ page }) => {
    await page.goto("/");

    // Should have h1
    const h1 = page.locator("h1");
    await expect(h1).toHaveCount(1);

    // Should have h2 for sections
    const h2 = page.locator("h2");
    expect(await h2.count()).toBeGreaterThanOrEqual(1);
  });

  test("should have proper button accessibility", async ({ page }) => {
    await page.goto("/");

    // Theme toggle should have aria-label
    const themeToggle = page.getByRole("button", { name: /toggle theme/i });
    await expect(themeToggle).toBeVisible();

    // Auth buttons should be accessible
    const entrarButton = page.getByRole("button", { name: /entrar/i });
    await expect(entrarButton).toBeVisible();
  });

  test("should have semantic landmarks", async ({ page }) => {
    await page.goto("/");

    // Should have header (banner)
    await expect(page.getByRole("banner")).toBeVisible();

    // Should have footer
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });
});
