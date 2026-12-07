# WASLA — Features, Roles, and Routes

## User roles

| Role | Purpose | Dashboard landing route |
|---|---|---|
| Tourist | Discover Egypt and manage personal travel activity | `/dashboard/tourist` |
| Guide | Maintain a guide profile and handle trip requests | `/dashboard/guide` |
| Admin | Manage users, guides, places, and packages | `/dashboard/admin` |

Public visitors can browse public pages. Booking and dashboard pages require authentication.

## Public website routes

| Route | Page | Description |
|---|---|---|
| `/` | Home | Landing page and discovery entry point |
| `/places` | Places | Browse/filter destinations |
| `/places/:placeId` | Place details | Information about a destination |
| `/governorates` | Governorates | Browse destinations by governorate |
| `/guides` | Guides | Browse guide profiles |
| `/guides/:guideId` | Guide profile | Selected guide information |
| `/packages` | Packages | Browse tour packages |
| `/packages/:id` | Package details | Selected package information |
| `/about` | About | Project information |
| `/contact` | Contact | Contact page |
| `*` | Not found | Fallback for unknown paths |

## Authentication routes

| Route | Page |
|---|---|
| `/login` | Sign in |
| `/signup` | Create a tourist or guide account |
| `/forgot-password` | Demo password recovery flow |

Authentication is currently implemented using local demo data and browser storage.

## Shared protected route

| Route | Access | Description |
|---|---|---|
| `/booking` | Any authenticated user | Booking flow for a selected place or guide |

The current booking/payment flow is demonstrative and does not charge real money.

## Tourist dashboard

All routes require the `tourist` role.

| Route | Responsibility |
|---|---|
| `/dashboard/tourist` | Dashboard overview |
| `/dashboard/tourist/profile` | View/update personal profile and avatar |
| `/dashboard/tourist/bookings` | Review booking records |
| `/dashboard/tourist/trips` | View trip information derived from bookings |
| `/dashboard/tourist/favorites` | View saved destinations |
| `/dashboard/tourist/reviews` | Review management UI; current page includes sample review data |

## Guide dashboard

All routes require the `guide` role.

| Route | Responsibility |
|---|---|
| `/dashboard/guide` | Dashboard overview |
| `/dashboard/guide/profile` | Guide profile management |
| `/dashboard/guide/bookings` | Review and accept/reject eligible requests |
| `/dashboard/guide/trips` | View/manage guide trip information |

Guide request handling uses local browser data, including pending, confirmed, and rejected states.

## Admin dashboard

All routes require the `admin` role.

| Route | Responsibility |
|---|---|
| `/dashboard/admin` | Admin overview |
| `/dashboard/admin/users` | User management |
| `/dashboard/admin/guides` | Guide management |
| `/dashboard/admin/places` | Add, edit, and delete destination records |
| `/dashboard/admin/packages` | Add, edit, and delete package records |

Admin edits are stored in the current browser, not a central database.

## Main user journeys

### Tourist
1. Browse destinations, guides, or packages.
2. Sign up/log in as a tourist.
3. Open a destination or guide and start booking.
4. Enter booking details and select a demo payment option.
5. Review bookings and trips in the dashboard.
6. Save destinations and update profile information.

### Guide
1. Register/log in with the guide role.
2. Complete guide profile details.
3. Open the guide dashboard.
4. Review incoming booking requests.
5. Accept or reject eligible pending requests.
6. Review trip information.

### Admin
1. Sign in with an admin account.
2. Open the admin dashboard.
3. Navigate to users, guides, places, or packages.
4. Maintain the local prototype records.

## Navigation configuration

Dashboard sidebar labels and paths are centralized in `src/app/config/dashboardNavigation.js`. Route definitions and guard composition are centralized in `src/app/router.jsx`.
