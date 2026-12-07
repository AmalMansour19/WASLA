# WASLA — Developer Setup and Workflow

## Requirements

- Node.js version compatible with the installed Vite release.
- npm.
- Git.
- A modern browser.

The current frontend prototype can run without a first-party backend.

## Installation

```bash
git clone https://github.com/AmalMansour19/WASLA.git
cd WASLA
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## npm scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite with hot module replacement |
| `npm run build` | Build the application into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
| `npm run build:gallery` | Run the gallery data build script |

## Quality checks

Before submitting changes:

```bash
npm run lint
npm run build
```

A successful build verifies bundling/compilation, not every user journey. Manually test the routes and role workflows affected by a change.

Vite may display large-chunk warnings. These do not automatically mean the build failed, but they are a signal to review lazy loading and code splitting.

## Project conventions

- Put feature-specific pages/components/services in `src/features/<feature>`.
- Keep shared layouts and reusable UI in `src/components`.
- Put providers, contexts, guards, and route definitions in `src/app`.
- Keep bundled datasets in `src/data`.
- Put cross-feature services in `src/services`.
- Keep browser storage access inside feature services where possible.
- Reuse PreferencesContext for language and theme.
- Add protected routes through the existing route guards.
- Update `src/app/config/dashboardNavigation.js` when adding dashboard navigation items.
- Keep Arabic and English labels aligned.
- Reuse global design tokens and the navy/orange brand palette.

## Git collaboration workflow

The shared integration branch is `develop`. Use a focused branch rather than committing directly to `develop`.

```bash
git switch develop
git pull origin develop
git switch -c feature/short-description

# Implement and test
npm run lint
npm run build

git add <specific-files>
git diff --cached --check
git commit -m "feat: describe the change"
git push -u origin feature/short-description
```

Open a pull request from the feature branch into `develop`. Review conflicts and build/CI results before merging.

Do not commit credentials, API secrets, or local environment files. Update documentation when routes, data shapes, storage keys, or workflows change.

## Troubleshooting

### Vite command/dependencies are missing
Run `npm install` from the project root.

### Port already in use
Use the alternate local URL printed by Vite, or stop the process occupying the port.

### Changes do not appear
Confirm the correct branch and route are running, check the browser console/terminal, and hard-refresh if needed.

### Unexpected demo data
Check localStorage. Saved values may override bundled mock/default data.

### Build fails
Find the first meaningful error above the final Vite summary. Check imports, syntax, and dependencies before treating later warnings as the cause.
