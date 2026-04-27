# Movie Ticket Booking — Frontend

## Overview
The Ticket-Flix Client is a modern, responsive web application built for movie ticket reservations. It serves two primary types of users: **Clients** (moviegoers) and **Admins**. The frontend interfaces with a RESTful backend API to handle authentication, movie cataloging, theater seat mapping, showtime scheduling, and ticket booking operations.

## Features

### Client (User) Features
- **Browse Movies:** View available movies, including descriptions, posters, and genres.
- **View Showtimes:** Check scheduled showtimes for specific movies at various theaters.
- **Seat Selection & Booking:** Interactive seat selection for specific showtimes. Seats reflect real-time availability statuses (available, booked).
- **User Profile:** View booking history, booking statuses (pending, confirmed, cancelled), and update profile information.

### Admin Features
- **Dashboard Overview:** View aggregated statistics such as total bookings, showtimes, and theaters.
- **Manage Movies:** Add new movies, edit existing movie details (name, director, poster URL, genre, description).
- **Manage Showtimes:** Schedule showtimes by assigning movies to specific theaters at designated dates and times.
- **Manage Users:** View platform user statistics (total clients, total admins) and delete user accounts.

### Shared Features
- **Authentication:** JWT-based login system for role-based access control (Admin vs. Client routes).

## Tech Stack & Tools

- **Framework:** Next.js 16.1.6 (App Router) with React 19.
- **Language:** TypeScript for strong typing of application logic and API contracts.
- **Styling:** Tailwind CSS v4 for utility-first styling, supplemented with `tw-animate-css` for animations.
- **UI Components:** Radix UI primitives and shadcn/ui for accessible, customisable components. Icons provided by `lucide-react`.
- **Data Fetching & State Management:** `axios` for HTTP requests and `@tanstack/react-query` (v5) for server state management, caching, and optimistic updates.
- **Forms & Validation:** `react-hook-form` coupled with `zod` schema validation via `@hookform/resolvers`.
- **Data Grids:** `@tanstack/react-table` for complex data tables (e.g., in Admin dashboards).
- **Testing:** Playwright (`@playwright/test`) configured for end-to-end (E2E) testing.
- **Linting & Formatting:** ESLint.

## Backend Connection

The frontend connects to the backend API using a centralized `axios` instance configured in `lib/axios.ts`.

- **Base URL:** Defined via the `NEXT_PUBLIC_API_URL` environment variable.
- **Authentication Interceptor:** A request interceptor automatically retrieves the JWT (`auth_token`) from `localStorage` and attaches it as a `Bearer` token to the `Authorization` header of every outgoing request.
- **Error Handling:** A response interceptor normalizes server error responses, ensuring that UI components consistently receive plain, readable error messages.
- **API Modularization:** All API endpoints are abstracted into specific service modules under `lib/api/` (e.g., `auth.ts`, `movies.ts`, `bookings.ts`, `users.ts`).
- **Data Contracts:** The application strictly enforces data contracts using comprehensive TypeScript interfaces defined in `lib/api/types.ts`. These types precisely mirror the backend database schema and composed responses, ensuring type safety when rendering movies, showtimes, theaters, and seat layouts.

## Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Setup:**
   Create a `.env.local` file in the root directory and specify your backend API URL. For example:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```

3. **Run Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
