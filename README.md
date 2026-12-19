# Workout Planner

A clean, mobile-first PWA for **planning your workout routine** and keeping your current working weights, sets, reps and times up to date — with Front & Back muscle heatmaps for each day and for the whole week.

It is a planner, not a logger: no calendars, history, streaks or accounts. All data stays in your browser's `localStorage`.

## Features

- **Workout days** – create, rename, reorder, duplicate and delete days; reorder/remove exercises. Start blank or load a starter Upper/Lower routine.
- **Muscle heatmaps** – per-day and weekly Front & Back diagrams. `Effective sets = primary × 1.0 × sets + secondary × 0.5 × sets`, shown on a 4-level red scale. Tap a muscle to see which exercises contribute.
- **In-place tracking** – sets, reps (`10` or `8-12`), weight (kg/lb, `BW` toggle for bodyweight lifts) and a short note, auto-saved.
- **Time** – auto-estimated time per exercise (`sets × (work + rest) + setup`, editable defaults), manual override, recorded time with a built-in stopwatch, and a day total.
- **Exercise library** – ~80 bundled exercises (works fully offline), searchable with muscle/equipment filters, plus custom exercises created by tapping muscles on the diagram.
- **Sync & sharing** – export/import JSON (file or clipboard) to move between phone and laptop; share a routine as a compressed `#import=…` link (weights/times excluded unless you opt in).
- **PWA** – installable via Safari's "Add to Home Screen", works offline, light/dark/system theme.

## Development

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

Stack: React 18, TypeScript, Vite, Tailwind CSS, `lucide-react`, `@mjcdev/react-body-highlighter`, `vite-plugin-pwa`, `lz-string`.

## Deploying to GitHub Pages

1. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes `dist/`.

`vite.config.ts` uses `base: './'`, so the app works at any sub-path such as `https://<user>.github.io/<repo>/`.

App icons are generated from `public/favicon.svg` with `scripts/generate-icons.mjs` (`npm i -D sharp && npm run icons`).
