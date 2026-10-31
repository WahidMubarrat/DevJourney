# Handoff — Milestone 1: Foundation & Auth

**Branch:** `m1-foundation` → PR into `dev` · **Tag:** `m1-done`
**Owner:** Person A · **Next up:** Person B — Milestone 2 (Data Model & Entry Logging)

## ✅ What works

- Expo SDK 54 app (**pinned** to what the team's test phones support; do not
  bump `expo` without team agreement), **JavaScript/JSX** (team decision
  mid-M1 — do NOT reintroduce TS)
- Dark terminal theme: `theme.js` mirrors DESIGN.md 1:1; UI primitives in
  `components/ui/` (Screen, Text, Button, Input, Card, TagChip, EmptyState, Loading)
- Tab shell: Home · Timeline · ＋(FAB) · Projects · Me, placeholder screens
- Auth: email/password login + register (zod-validated), session gate via a
  shared `useSession()` hook + `<Redirect>` in each group layout (expo-router
  v5 on SDK 53 has no `Stack.Protected`), session persists across restarts
- OAuth groundwork: `devjourney://` scheme, `lib/oauth.js` helper,
  `OAuthButtons` on both auth screens
- `0001_init.sql`: profiles table + auto-create trigger (OAuth-aware names/avatars) + RLS
- Sign out (Me tab, confirm dialog) returns to login
- Gates: `npm run lint` ✓ · `npx jest` (4 tests) ✓ · `expo export` ios+android ✓

## ⚠️ Known issues / not done

1. **OAuth unverified end-to-end** — code is per HLD recipe 7.5 but needs the
   provider-console credentials + a development build (Expo Go is unreliable for
   OAuth). Person B: ask the owner to finish Supabase provider config, verify
   once on a dev build; email/password is unaffected.
2. **Migration not yet applied to the shared cloud project** — run
   `supabase/migrations/0001_init.sql` in the SQL Editor (or `supabase db push`)
   before testing register. Also disable "Confirm email" in Auth settings.
3. `.env` uses legacy `EXPO_PUBLIC_SUPABASE_KEY` — client accepts both it and
   `EXPO_PUBLIC_SUPABASE_ANON_KEY`; `.env.example` documents the canonical name.
4. App icon/splash images are still Expo template art — Person D replaces them
   (DESIGN.md: `#0B1220` backgrounds are already set in app.json).
5. `expo export` verified the bundle; no on-device run yet — run `npm start`
   and walk login/register before starting M2 (relay rule).

## 🔑 Gotchas

- ESLint alias: `import/no-unresolved` ignores `^@/` (jsconfig paths aren't
  visible to the resolver) — see `eslint.config.js` before "fixing" it.
- jest `testMatch` covers `.js/.jsx` — keep new tests in `__tests__/*.test.js`.
- `theme.js` is the only place colors may appear; review enforces this.
- The `＋` tab is a real route (`app/(tabs)/add.jsx`) so the FAB navigates
  normally; M2 replaces its contents with the entry-type picker.

---

# Handoff - Milestone 2: Data Model & Entry Logging

**Owner:** Person B

## What works

- `0002_entries.sql` adds the unified `entries` table, indexes, RLS policies,
  updated-at trigger, and `list_all_tags()`.
- Runtime zod schemas validate all four entry types and metadata payloads.
- Entry config drives labels, type colors, metadata fields, forms, and cards.
- Entry API lives in `lib/api/entries.js`; profile fetching moved to
  `lib/api/profiles.js` so Supabase access stays behind the API layer.
- Add screen logs problems, hackathons, skills, and certifications.
- Timeline has search, segmented type filters, FlashList rendering, refresh,
  pagination, entry cards, and edit navigation.
- Edit screen updates entries and deletes with confirm plus optimistic list removal.
- `scripts/seed.js` creates `demo@devjourney.app` and inserts 64 varied rows.

## Known issues / not done

1. Apply `supabase/migrations/0002_entries.sql` to the shared Supabase project.
2. Add `SEED_SERVICE_KEY` to `.env` before running `npx tsx scripts/seed.js`.
3. CRUD/RLS/on-device regression could not be verified here because dependencies
   are not installed locally (`node_modules` is missing).

## Gotchas

- Do not prefix the seed service key with `EXPO_PUBLIC_`.
- `TagInput` uses `list_all_tags()` and falls back to selecting entry tags if that
  RPC is not present yet.

---

# Handoff - Milestones 3 and 4: Insights, Projects & Release

## What works

- Dashboard stats, activity streak, breakdown bars, debounced timeline search,
  type/tag/date filters, and stats tests.
- Projects and deployments CRUD, deployment status/uptime display, recent check
  history, and the `ping-deployments` Edge Function.
- `0003_projects.sql`, `0004_rpcs.sql`, and `eas.json` are included.

## External setup still required

- Apply migrations `0003_projects.sql` then `0004_rpcs.sql` to Supabase.
- Deploy the Edge Function and set `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET`.
- Configure pg_cron/pg_net for nightly checks and run an EAS build.
