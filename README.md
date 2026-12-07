# WASLA — Discover Egypt

WASLA is a bilingual tourism discovery and trip-planning web application focused on Egypt. It brings destinations, governorates, tour guides, and tour packages into one interface, with role-based dashboards for tourists, guides, and administrators.

> **Project status:** This repository contains a frontend application. Authentication, bookings, favorites, guide workflows, and admin management use browser storage and/or local demo data. It is a functional prototype, not a production-connected booking platform. No first-party backend or production payment gateway is configured.

## Main capabilities

- Explore Egyptian destinations and governorates.
- Browse destination details, tour guides, and tour packages.
- Register and sign in as a tourist or guide; access role-based demo admin features.
- Manage tourist profiles, bookings, trips, saved destinations, and reviews.
- Separate dashboards for tourists, guides, and administrators.
- Admin interfaces for users, guides, destinations, and packages.
- Arabic/English language and light/dark theme preferences.

## Technology

React 19 · Vite 8 · React Router 7 · Tailwind CSS 4 · lucide-react · Axios · JavaScript ES modules · JSON/GeoJSON · browser localStorage.

## Getting started

Requirements: Node.js compatible with the installed Vite release and npm.

```bash
git clone https://github.com/AmalMansour19/WASLA.git
cd WASLA
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build in `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run Oxlint |
| `npm run build:gallery` | Run gallery data build script |

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Features, roles, and routes](docs/FEATURES.md)
- [Data and browser storage](docs/DATA-AND-STORAGE.md)
- [Developer setup and workflow](docs/DEVELOPMENT.md)

## Repository structure

```text
src/
  app/          App root, providers, contexts, guards, router
  components/   Shared components and layout shells
  data/         Destination, governorate, and guide datasets
  features/     Feature pages, components, and services
  services/     Cross-feature services
  main.jsx      React entry point
public/         Static images, icons, and video
docs/           Project documentation
```

## Demo accounts

Defined in `src/features/auth/data/mockUsers.js`:

| Role | Email | Password |
|---|---|---|
| Tourist | `tourist@wasla.com` | `123456` |
| Guide | `guide@wasla.com` | `123456` |
| Admin | `admin@wasla.com` | `123456` |

These are public demo credentials only. Never use them for real accounts.

## Prototype limitations

- Authentication and password/profile changes are client-side demo behavior; this is not secure production authentication.
- Bookings and admin edits are stored in the current browser and are not synchronized across devices or users.
- Payment status is simulated; no real card charge or wallet transfer takes place.
- Some reviews/dashboard information uses sample data.
- Browser storage can be cleared and is not a durable database.

## Contribution workflow

1. Update your local `develop` branch.
2. Create a focused feature branch.
3. Implement changes within the relevant feature/module.
4. Run `npm run lint` and `npm run build`.
5. Commit and push the feature branch.
6. Open a pull request targeting `develop`.

Do not commit secrets or local environment files. Update documentation when routes, data structures, or workflows change.
