# A Day in Tennis

A mobile-first, installable training companion for adult tennis beginners. The first release teaches forehand, two-handed backhand, and serve through technical cues, footwork, physical preparation, measurable gates, and locally stored practice history.

## Highlights

- Three complete stroke curricula with four proficiency stages and seven phases each
- Adaptive 20, 40, and 60 minute practice sessions
- Separate skill and body-capacity progress rails
- Offline-first PWA with interrupted-session recovery
- Local-only IndexedDB storage with validated JSON backup and restore
- Accessible, responsive interface designed for one-handed mobile use

## Local development

```bash
npm install
npm run dev
```

Run the complete verification suite with:

```bash
npm run verify
npm run test:e2e
```

## Architecture

The application uses React, TypeScript, Vite, React Router, Dexie, Zod, and Workbox through `vite-plugin-pwa`. Curriculum content ships as validated static data; personal settings, progress, and sessions stay on the user's device.

## Deployment

The repository includes Vercel SPA rewrites and cache/security headers in `vercel.json`. Vercel should use the Vite defaults: `npm run build` and the `dist` output directory.
