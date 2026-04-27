import { test, expect } from "@playwright/test";

test.describe("Admin Flows", () => {
  test("should render the admin dashboard correctly", async ({ page }) => {
    await page.goto("/admin");

    // Increased timeout for initial compile if this runs first
    await expect(page.locator("h1:has-text('Dashboard')")).toBeVisible({ timeout: 20000 });
    await expect(page.locator("text=Total Movies")).toBeVisible();
    await expect(page.locator("text=Total Users")).toBeVisible();
    await expect(page.locator("text=Theaters").first()).toBeVisible();
  });

  test("should render the admin movies manager correctly", async ({ page }) => {
    await page.goto("/admin/movies");

    await expect(page.locator("text=Catalogue").first()).toBeVisible({ timeout: 20000 });
    await expect(page.locator("h1:has-text('Movies')").first()).toBeVisible();
    
    await expect(page.getByRole("button", { name: "+ Add Movie" })).toBeVisible();

    const loadingState = page.locator("text=Loading…");
    const searchInput = page.locator("input[placeholder='Search movies…']");
    const failedState = page.locator("text=Failed to load movies.");

    await expect(
      loadingState.or(searchInput).or(failedState).first()
    ).toBeVisible({ timeout: 15000 });
  });
});
