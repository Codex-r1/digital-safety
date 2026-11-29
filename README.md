# Digital Safety Ambassador

A mobile-first, offline-capable progressive web app for the KGGA digital safety pilot. Young people learn through five short lessons, become Digital Safety Ambassadors, lead advocacy missions in their Guide units and communities, and log their reach without collecting anyone's personal details.

**Learn → Plan → Advocate → Document → Improve**

## Features

| Proposal feature | Where |
|---|---|
| Mobile browser access, home-screen install, offline lessons and missions | `public/manifest.webmanifest`, `scripts/build-service-worker.js` |
| Five lessons with card-by-card learning and 3-question quizzes (pass mark 2/3) | `src/content.js`, `src/screens/lesson.jsx` |
| Ambassador recognition and a printable certificate | `src/screens/ambassador.jsx` |
| Five advocacy missions with key messages, steps, discussion prompts and a call to action | `src/screens/mission.jsx` |
| Activity log: mission, date, activity type, approximate reach, group commitment and non-identifying feedback | `src/screens/log-new.jsx`, `src/screens/log.jsx` |
| Personal progress: journey tracker, impact totals and achievements | `src/screens/home.jsx`, `src/screens/me.jsx` |
| Data protection: local-first storage, personal-detail checks on free text, data export and erase | `src/lib/store.js`, `src/lib/privacy.js` |
| Optional accounts, sync and aggregate pilot totals for coordinators | `src/lib/sync.js`, `supabase/schema.sql` |

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

## Check the PWA

```sh
npm run build
npm run preview
```

Open the preview, wait for the service worker to activate, then switch the network off in DevTools and reload. Every lesson and mission guide still opens. When a new version is deployed, the app shows a "New version is ready" prompt instead of reloading on its own. The app assumes deployment at the root of an HTTPS origin.

## Design system

- **Tailwind CSS v4 with shadcn/ui components** (`components.json`, `src/components/ui`). Add more with `npx shadcn@latest add <component>`.
- **Tokens** live in `src/index.css`. The dark "night" theme is the default; `.light` on `<html>` switches to the light theme. Use semantic classes (`bg-card`, `text-muted-foreground`, `text-highlight`) rather than raw colours.
- **Palette:** deep ink background, a marigold signal colour (`primary`), and mint for success. `highlight` is the accessible text version of the primary colour in each theme.
- **Type:** Bricolage Grotesque for display, Atkinson Hyperlegible Next for body text (designed for readability). Both are bundled so they work offline.
- **Layout:** a bottom tab bar on phones and a sidebar on desktop. Lessons open full-screen with a step progress bar.

## Data and sync

The app is **local-first**: progress and logs are saved on the device (`localStorage`), so everything works without an account or a connection.

To turn on accounts and syncing:

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. In **Authentication → Email templates → Magic link**, include `{{ .Token }}` so people receive a 6-digit code (it is easier to use in an installed app than a link).
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. To give a coordinator the pilot totals card, add their user id to the `coordinators` table.

Row-level security limits each person to their own records. Activity logs are append-only, and `pilot_totals()` returns aggregates only.

## Before the pilot

- Review all lesson, mission and support wording with KGGA, especially the support contacts in `src/content.js` (1195 GBV helpline, 333 Safaricom scam SMS reporting, KE-CIRT/CC).
- Test the Supabase setup end to end with a test project before sharing the link.
- Test installation and offline mode on the Android devices participants use.
