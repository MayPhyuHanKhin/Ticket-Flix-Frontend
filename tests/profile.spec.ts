import { test, expect } from "@playwright/test";

const mockUser = {
  id: 999,
  name: "Test User",
  email: "test@example.com",
  role: "client",
  created_at: "2026-01-01T00:00:00Z",
};

const mockProfileData = {
  user: mockUser,
  bookings: [],
};

const mockUpdatedProfile = {
  ...mockUser,
  name: "Updated Name",
  email: "updated@example.com",
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

test.describe("Deep Functional Flow - Profile Editing", () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
    page.on('requestfailed', request => console.log('REQ FAILED:', request.url(), request.failure()?.errorText));

    await page.goto("/");
    await page.evaluate((user) => {
      localStorage.setItem("auth_user", JSON.stringify(user));
      localStorage.setItem("auth_token", "fake-token");
    }, mockUser);

    await page.route("**/users/999", async (route) => {
      console.log('Intercepted /users/999:', route.request().method());
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
      } else if (route.request().method() === "PUT") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: corsHeaders,
          body: JSON.stringify(mockUpdatedProfile),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: corsHeaders,
          body: JSON.stringify(mockProfileData),
        });
      }
    });

    await page.goto("/client/profile");
  });

  test("should allow user to edit their profile", async ({ page }) => {
    // 1. Verify profile loaded
    await expect(page.locator(`h1:has-text('${mockUser.name}')`)).toBeVisible({ timeout: 10000 });

    // 2. Click 'Edit Profile'
    await page.getByRole("button", { name: "Edit Profile" }).click();

    // 3. Ensure dialog opens and fields are populated
    await expect(page.locator("h2:has-text('Edit Profile')")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("input#profile-name")).toHaveValue(mockUser.name);
    await expect(page.locator("input#profile-email")).toHaveValue(mockUser.email);

    // 4. Update the fields
    await page.fill("input#profile-name", "Updated Name");
    await page.fill("input#profile-email", "updated@example.com");

    // 5. Save changes
    await page.getByRole("button", { name: "Save Changes" }).click();

    // 6. Wait for success toast
    try {
      await expect(page.locator("text=Profile updated!")).toBeVisible({ timeout: 10000 });
    } catch (err) {
      console.log('FINAL HTML:', await page.content());
      throw err;
    }

    // 7. Verify the UI updated with new name
    await expect(page.locator("h1:has-text('Updated Name')")).toBeVisible({ timeout: 10000 });
  });
});
