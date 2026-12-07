# WASLA — Architecture

## Application overview

WASLA is a client-side single-page application built with React and Vite. Its source is organized into application infrastructure, shared UI, datasets, feature modules, and cross-feature services. The current project is a frontend prototype: there is no first-party backend API configured.

## Startup flow

1. `src/main.jsx` imports global CSS and mounts the React application in StrictMode.
2. `src/app/App.jsx` composes providers and the router.
3. `src/app/providers.jsx` nests `PreferencesProvider` and `AuthProvider`.
4. `src/app/router.jsx` defines public, authentication, protected, and role-specific routes.

## Global contexts

### AuthContext

Implemented in `src/app/contexts/AuthContext.jsx`. It initializes the current user through the authentication service and exposes:

- `user` and `isAuthenticated`
- `login`, `signup`, and `logout`
- `requestPasswordReset` and `resetPassword`
- `updateProfile`

Persistence and account operations are delegated to `src/features/auth/services/authService.js`.

### PreferencesContext

Implemented in `src/app/contexts/PreferencesContext.jsx`. It manages:

- Language: English (`en`) or Arabic (`ar`)
- Theme: light or dark
- Language/theme setters and toggle functions
- Translation helper `t(key)`

Preferences are persisted using `wasla-language` and `wasla-theme`. The provider updates the document language, text direction, dark class, and color scheme.

## Layout shells

| Layout | Responsibility |
|---|---|
| `MainLayout` | Public navbar, route outlet, footer, and scroll reset |
| `AuthLayout` | Focused login/signup/password recovery experience |
| `DashboardLayout` | Full-height dashboard with shared header/sidebar |

The public navbar is fixed; MainLayout reserves vertical space so page content starts below it. DashboardLayout is independent from the public-site layout.

## Route guards

Located in `src/app/guards`:

- `ProtectedRoute` redirects signed-out visitors to `/login`.
- `RoleRoute` allows only the configured role(s); other signed-in users are redirected to `/`.
- `DashboardRedirect` sends a user to the dashboard matching their role.

These are client-side route controls. Production authorization must also be enforced by a backend.

## Feature modules

Feature code is grouped under `src/features/<feature>`. A feature may contain pages, components, services, data, and utilities. Current major modules include auth, home, places, guides, packages, bookings, trips, guide, tourist, admin, profile, favorites, reviews, about, contact, and not-found.

## Typical data flow

```text
Router -> Page -> Feature components
                  |
                  v
             Feature service
                  |
       +----------+-----------+
       |          |           |
     JSON     localStorage  External API
```

Pages should use feature services for persistence and data operations where possible. Global cross-feature state belongs in the relevant context.

## Styling and assets

- Tailwind CSS 4 is integrated through `@tailwindcss/vite`.
- Global styles and design tokens are in `src/index.css`.
- Main brand colors: navy `#102B43`, orange `#FF8A32`.
- Icons come from `lucide-react`.
- Static assets live under `public/images`, `public/videos`, and `public`.

## Backend integration direction

When introducing a backend, preserve page/service boundaries where practical and replace local storage operations inside services with API calls. Add server-side authentication, role authorization, validation, durable database storage, and secure payment-provider integration. Never put private secrets in client-side code.
