# WASLA — Data, Services, and Browser Storage

## Data sources

WASLA currently combines bundled JSON/GeoJSON data, mock records, browser localStorage, and a public external image lookup API.

### Bundled datasets

Datasets are located under `src/data`, including:

- `all-places.json`
- `places.json` and governorate-specific place files
- `places-with-images.json`
- `featured-places.json`
- `egypt-governorates.geojson`
- `guides/guides.json`
- `wasla-data.js` and `places.js`

Keep the data shape consistent when updating these files. Check the consuming page/service before renaming fields.

## External image lookup

`src/services/imageService.js` uses Axios to query Wikimedia Commons for image files matching a place name. When a suitable result exists, it returns a thumbnail URL, description-page URL, license label, and artist/creator value when available. Missing results or request failures return `null`.

This integration provides image lookup only; it is not the application's backend.

## localStorage keys

Values are scoped to the current browser profile and website origin. They are not shared across devices or browsers.

| Key | Purpose |
|---|---|
| `wasla_users` | Accounts created through demo signup |
| `wasla_current_user` | Current signed-in user snapshot |
| `wasla_password_overrides` | Demo password reset values |
| `wasla_profile_overrides` | Saved profile field overrides |
| `wasla-language` | Selected language (`en` / `ar`) |
| `wasla-theme` | Selected theme (`light` / `dark`) |
| `wasla_bookings` | Tourist booking records |
| `wasla_favorites` | Saved place IDs grouped by user ID |
| `wasla_package_favorites` | Saved package IDs grouped by user ID |
| `wasla_admin_places` | Admin-managed place records |
| `wasla_admin_packages` | Admin-managed package records |

Guide-specific booking modules may maintain additional local data. Inspect their implementation before resetting or migrating that data.

## Authentication storage

Authentication logic is in `src/features/auth/services/authService.js` and exposed through AuthContext.

- Demo accounts originate in `src/features/auth/data/mockUsers.js`.
- Signup appends accounts to `wasla_users`.
- The active user snapshot is saved in `wasla_current_user`.
- Password and profile overrides are stored separately.
- Password fields are omitted from the user object returned to UI consumers.

**Security warning:** this is not production authentication. Client-side passwords/session data are not secure. A production system needs server-side password hashing, secure sessions/tokens, input validation, and server-side role authorization.

## Booking storage

`src/features/bookings/services/bookingService.js` stores records under `wasla_bookings`. A record contains identifiers for the user and booked item, item type/name/image, date, guest count, pricing, status, payment method/status/mode, and creation timestamp.

- Guide bookings are initialized as `Pending`.
- Other booking types are initialized as `Confirmed` by the current service.
- Payment metadata is demo-only; it does not represent a verified financial transaction.
- Tourist booking/trip pages read records associated with the current user.
- Cancellation changes the matching record's status locally.

The guide dashboard also has booking-request handling. Keep both sides' booking field names and status conventions aligned when changing the workflow.

## Favorites

- Place favorites: `src/features/places/services/favoritesService.js`, stored under `wasla_favorites`.
- Package favorites: `src/features/packages/packageFavorites.js`, stored under `wasla_package_favorites`.

Both collections are grouped by user ID and intentionally use separate storage keys.

## Admin persistence

- `adminPlacesService.js` reads the initial place dataset and persists edits under `wasla_admin_places`.
- `adminPackagesService.js` reads shared package data and persists edits under `wasla_admin_packages`.

When a valid saved array exists, it takes precedence over bundled defaults.

## Resetting local demo data

1. Open the application on the relevant origin.
2. Open browser Developer Tools → Application/Storage → Local Storage.
3. Review the WASLA keys.
4. Delete only the keys you intend to reset, then reload.

This action is destructive: it may remove demo accounts, profile edits, bookings, favorites, and admin changes.

## Production migration checklist

- Define server/database schemas and validation.
- Add APIs for accounts, profiles, destinations, guides, packages, bookings, favorites, and reviews.
- Enforce role permissions on the server.
- Replace business-data localStorage with backend persistence.
- Implement secure payment-provider integration and server-side transaction verification.
- Add network loading, retry, and error handling.
- Establish image attribution/licensing rules, backups, monitoring, and privacy controls.
