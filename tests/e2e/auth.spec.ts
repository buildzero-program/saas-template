import { test, expect } from "@playwright/test";

test.describe("Auth Flow", () => {
  test("should show login button on landing page when not authenticated", async ({
    page,
  }) => {
    await page.goto("/");

    // Header has "Entrar" button
    await expect(
      page.getByRole("banner").getByRole("button", { name: /entrar/i })
    ).toBeVisible();
  });

  test("should navigate to sign-in page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("button", { name: /entrar/i }).click();

    await expect(page).toHaveURL(/\/sign-in/);
    await expect(page.getByText("Entrar", { exact: true })).toBeVisible();
  });

  test("should show OAuth buttons on sign-in page", async ({ page }) => {
    await page.goto("/sign-in");

    await expect(page.getByRole("button", { name: /google/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /github/i })).toBeVisible();
  });

  test("should navigate to sign-up from sign-in", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByRole("link", { name: /criar conta/i }).click();

    await expect(page).toHaveURL(/\/sign-up/);
  });

  test("should show OAuth buttons on sign-up page", async ({ page }) => {
    await page.goto("/sign-up");

    await expect(page.getByRole("button", { name: /google/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /github/i })).toBeVisible();
  });

  test("should navigate to sign-in from sign-up", async ({ page }) => {
    await page.goto("/sign-up");
    await page.getByRole("link", { name: /entrar/i }).click();

    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("should show sign-up page title and description", async ({ page }) => {
    await page.goto("/sign-up");

    await expect(page.getByText("Criar conta", { exact: true })).toBeVisible();
    await expect(page.getByText(/comece sua jornada/i)).toBeVisible();
  });

  test("should show sign-in page title and description", async ({ page }) => {
    await page.goto("/sign-in");

    await expect(page.getByText("Entrar", { exact: true })).toBeVisible();
    await expect(page.getByText(/bem-vindo de volta/i)).toBeVisible();
  });
});
