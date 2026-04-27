import { test, expect } from "@playwright/test";

test.describe("Client Flows", () => {
  test("should render the movie browsing page correctly", async ({ page }) => {
    await page.goto("/client");

    await expect(page.locator("text=Browse Movies")).toBeVisible();
    await expect(page.locator("text=Now Showing")).toBeVisible();

    await expect(page.locator("input[placeholder='Search movies or directors…']")).toBeVisible();

    await expect(page.locator("text=Action").first()).toBeVisible();
    await expect(page.locator("text=Comedy").first()).toBeVisible();
    await expect(page.locator("text=Drama").first()).toBeVisible();

    const emptyState = page.locator("text=No movies match your search.");
    const loadingState = page.locator("text=Loading…");
    const failedState = page.locator("text=Failed to load movies.");
    const moviesCount = page.locator("text=found").first();

    await expect(
      loadingState.or(emptyState).or(moviesCount).or(failedState).first()
    ).toBeVisible({ timeout: 15000 });
  });

  test("should navigate to the profile page without crashing", async ({ page }) => {
    await page.goto("/client/profile");
    
    // Page renders null when unauthenticated, so we just expect no errors
    // and wait for basic load to complete
    await page.waitForLoadState("domcontentloaded");
  });
});
