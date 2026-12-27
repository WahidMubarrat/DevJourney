# DevJourney

A mobile app where CS students **log as they go** — CP problems, hackathons,
skills, certifications, projects — and see it all as stats, a timeline, and
uptime-tracked deployments. No more scrambling before internship deadlines
trying to remember what you did 6 months ago.

- 📐 `HLD.md` — architecture, database design, milestones M1–M4 (the build plan)
- 🎨 `DESIGN.md` — design tokens, component specs, copy voice (the look & feel)

**Status:** M1 and M2 implemented; M3 and M4 repository implementation complete.

## Tech stack

Expo SDK 54 · React Native 0.81 · JavaScript/JSX (expo-router v6) · Supabase
(Auth + Postgres + RLS) · TanStack Query v5 · react-hook-form + zod · FlashList v2

> The Expo SDK is pinned to what the team's test phones support — currently
> **SDK 54**. Don't bump `expo` without team agreement.

## Setup from a clean clone

```bash
npm install

# 1. Environment
cp .env.example .env
#    Fill EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY
#    from Supabase Dashboard → Settings → API.

# 2. Database — apply migrations in order (one-time):
#    Open the Supabase Dashboard → SQL Editor and run each file in
#    supabase/migrations/ (0001_init.sql first), or use:
#    npx supabase link --project-ref <REF> && npx supabase db push

# 3. Auth settings (Dashboard → Authentication):
#    - Disable "Confirm email" (v1 has no verification flow)
#    - Providers: enable Google/GitHub with your OAuth client IDs/secrets
#      (callback URL: https://<PROJECT_REF>.supabase.co/auth/v1/callback)
#    - URL Configuration → Redirect URLs: allow devjourney://**

# 4. Run
npm start        # press i (iOS sim) / a (Android) / scan QR for Expo Go
```

## M3/M4 setup

Apply migrations in order through `0005_api_grants.sql`. If you already ran
`0001` through `0004`, run only `0005_api_grants.sql` to grant the Data API roles
the required table and RPC permissions; the existing RLS policies still isolate
each user's rows. For deployment checks, deploy
`supabase/functions/ping-deployments` and set `SUPABASE_SERVICE_ROLE_KEY` and
`CRON_SECRET` as Supabase function secrets. The app's “Check now” action invokes
the function with the signed-in user's session.

Enable `pg_cron` and `pg_net`, then run `supabase/cron.sql` with the project URL
and secret substituted. The nightly cron request must use
`Authorization: Bearer <CRON_SECRET>`.
`eas.json` contains development, preview APK, and production profiles.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Expo dev server |
| `npm run lint` | ESLint (expo flat config) |
| `npm run test` | Jest unit tests |
| `npm run format` | Prettier over the repo |

> Note: this project is **JavaScript-first** — there is no `typecheck` script.
> Run `npx tsc --noEmit --allowJs false` only if you re-add TypeScript files.
> CI gate = `lint` + `test` + a successful `npx expo export --platform ios`.

## Conventions

- **Language:** JavaScript/JSX. Do not introduce `.ts/.tsx` without team agreement.
- **Imports:** path alias `@/` maps to the repo root (`@/lib/supabase`, `@/components/ui`).
- **Styling:** every color/size comes from `theme.js` (mirror of `DESIGN.md`).
  Hardcoded hex values are rejected in review.
- **Data access:** screens never import `@/lib/supabase` directly — go through
  `lib/api/*`. All payloads validated by zod schemas from `lib/schemas.js`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
- **Branches:** one branch per milestone (`m1-foundation`, `m2-logging`,
  `m3-insights`, `m4-projects-release`); PR into `dev`, release to `main`.

## Project layout

```
app/            routes (expo-router): _layout, (auth)/, (tabs)/
components/ui   design-system primitives (Button, Card, Input, …)
hooks/          TanStack Query hooks
lib/api/        supabase data layer — the ONLY place that touches supabase-js
lib/schemas.js  zod schemas shared by forms and api
supabase/migrations/  ordered SQL migrations
theme.js        DESIGN.md tokens as code — single source of styling truth
```
