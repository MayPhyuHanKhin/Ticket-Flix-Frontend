import { test, expect } from "@playwright/test";

const mockUser = {
  id: 999,
  name: "Test User",
  email: "test@example.com",
  role: "client",
  created_at: "2026-01-01T00:00:00Z",
};

const mockMovies = [
  {
    id: 1,
    movie_name: "Mocked Movie",
    director: "Jane Doe",
    movie_poster_url: "https://example.com/poster.jpg",
    genre: "Action",
    description: "An exciting mocked movie.",
    created_by: 1,
    created_at: "2026-01-01T00:00:00Z",
  },
];

const mockMovieDetail = {
  ...mockMovies[0],
  showtimes: [
    {
      id: 100,
      movie_id: 1,
      theater_id: 10,
      show_datetime: "2026-12-01T14:00:00Z",
      status: "scheduled",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
      theater: {
        id: 10,
        name: "Mock Theater 1",
        total_rows: 1,
        total_columns: 2,
        total_seats: 2,
        active_seats: 2,
        booked_seats: 0,
        seats: [
          {
            id: 1,
            theater_id: 10,
            row_label: "A",
            column_number: 1,
            seat_name: "A1",
            seat_type: "standard",
            base_price: "15.00",
            is_active: 1,
            created_at: "2026-01-01T00:00:00Z",
            updated_at: "2026-01-01T00:00:00Z",
          },
          {
            id: 2,
            theater_id: 10,
            row_label: "A",
            column_number: 2,
            seat_name: "A2",
            seat_type: "standard",
            base_price: "15.00",
            is_active: 1,
            created_at: "2026-01-01T00:00:00Z",
            updated_at: "2026-01-01T00:00:00Z",
          },
        ],
      },
      bookings: [],
    },
  ],
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

test.describe("Deep Functional Flow - Booking", () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
    page.on('requestfailed', request => console.log('REQ FAILED:', request.url(), request.failure()?.errorText));

    await page.goto("/");
    await page.evaluate((user) => {
      localStorage.setItem("auth_user", JSON.stringify(user));
      localStorage.setItem("auth_token", "fake-token");
    }, mockUser);

    await page.route("**/movies", async (route) => {
      console.log('Intercepted /movies:', route.request().method());
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: corsHeaders,
          body: JSON.stringify(mockMovies),
        });
      }
    });

    await page.route("**/movies/1", async (route) => {
      console.log('Intercepted /movies/1:', route.request().method());
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: corsHeaders,
          body: JSON.stringify(mockMovieDetail),
        });
      }
    });

    await page.route("**/bookings", async (route) => {
      console.log('Intercepted /bookings:', route.request().method());
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
      } else {
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          headers: corsHeaders,
          body: JSON.stringify({ id: 999, status: "confirmed" }),
        });
      }
    });

    await page.goto("/client");
  });

  test("should allow user to navigate to movie, select theater/seat and book", async ({ page }) => {
    // Print page content to see what rendered if timeout happens
    try {
      await expect(page.locator("text=Mocked Movie").first()).toBeVisible({ timeout: 5000 });
    } catch (e) {
      console.log('FINAL HTML:', await page.content());
      throw e; // rethrow so test fails
    }
    
    await page.locator("text=Mocked Movie").first().click();
    await expect(page.locator("h1:has-text('Mocked Movie')")).toBeVisible({ timeout: 5000 });
    
    await expect(page.locator("text=Mock Theater 1").first()).toBeVisible({ timeout: 5000 });
    await page.locator("text=Mock Theater 1").first().click();

    await expect(page.locator("h2:has-text('Choose Your Seats')")).toBeVisible({ timeout: 5000 });
    
    await expect(page.locator("button:has-text('A1')")).toBeVisible({ timeout: 5000 });
    await page.click("button:has-text('A1')");
    
    await expect(page.locator("button:has-text('Book Now')")).toBeVisible({ timeout: 5000 });
    await page.click("button:has-text('Book Now')");

    await expect(page.locator("text=Booking confirmed!")).toBeVisible({ timeout: 5000 });
  });
});
