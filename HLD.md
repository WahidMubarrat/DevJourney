# DevJourney — High-Level Design (HLD)

> **For the implementing agent:** Build strictly in milestone order (M1 → M2 → M3 → M4).
> Each milestone assumes the previous one is merged to `main`. Do not change contracts
> (schemas, file locations, exported APIs) that earlier milestones established — later
> milestones depend on them. Verify every acceptance criterion before handing off.
>
> **LANGUAGE NOTE (updated during M1):** the codebase is **JavaScript/JSX**,
> not TypeScript. All file examples below use `.js`/`.jsx`; zod carries the
> type-safety load at runtime. Do not introduce `.ts/.tsx` without team agreement.

---

## 1. What we're building

**DevJourney** is a mobile app (React Native / Expo) where CS students *log as they go*:
competitive-programming problems, hackathons, skills, certifications, and projects.
It aggregates everything into a dashboard of stats, a searchable/filterable timeline,
and uptime-tracked deployed projects — so nobody scrambles before internship season
trying to remember what they did 6 months ago.

### Goals (v1 scope)

1. Email/password accounts **plus OAuth sign-in with Google & GitHub** (Supabase Auth); every user sees only their own data.
2. Log **CP problems** (platform, topic, difficulty, link), **hackathons** (name, role,
   result, tech used), **skills** (category, level), **certifications** (issuer, credential).
3. Log **projects** with repo/live URLs, tech tags, and links to related entries.
4. Track **deployed URLs** with server-side pings → status dot + 30-day uptime %.
5. **Dashboard**: totals, per-type counts, monthly activity, streaks, breakdowns.
6. **Timeline**: unified reverse-chronological feed of everything logged.
7. **Search & filter**: by keyword, tech tag, entry type, date range.

### Non-goals (explicitly deferred — decided by product owner)

- ❌ Resume bullet-point generation (AI or templates) — *Phase 2*.
- ❌ Shareable public portfolio web page — *Phase 2*.
- ❌ Social features (friends, leaderboards), Apple sign-in (needs a paid Apple Developer account), offline sync.

---

## 2. Locked tech decisions

| Layer | Choice | Why |
|---|---|---|
| Mobile | **Expo SDK 54 (pinned) + JavaScript/JSX + expo-router v6** | File-based routing, OTA updates, EAS builds. JS chosen over TS during M1; SDK pinned to what the team's test phones support — currently 54 (see §6 conventions). |
| Backend | **Supabase** (Postgres + Auth + Edge Functions + pg_cron) | Relational reporting app: joins, `GROUP BY` rollups, array-tag filtering, built-in FTS/trigram search, SQL-scheduled pings. Firebase/Firestore fights exactly these workloads. |
| Data fetching | **TanStack Query v5** (`@tanstack/react-query`) | Cache + invalidation around supabase-js; standard pairing. |
| OAuth | **expo-web-browser + expo-linking** (system browser, deep-link return) | Supabase-hosted consent pages; zero provider-native SDKs to maintain. |
| Forms | **react-hook-form + zod** | One zod schema validates both form input and API payloads. |
| Lists | **@shopify/flash-list** | Fast long feeds (timeline, search results). |
| Charts | Plain `View`s with % widths (zero chart deps) | YAGNI; swap in `react-native-gifted-charts` later only if needed. |
| Dates | **dayjs** | Tiny, familiar. |
| Release | **EAS Build** (development / preview / production profiles) | Cloud APK/IPA without local Android Studio/Xcode pain. |

**Versioning rule:** versions are PINNED and must not drift: **Expo SDK 54 ·
RN 0.81 · expo-router ~6** (the SDK tracks the team's test devices — currently
54; do not bump without team agreement). Add new packages with
`npx expo install <pkg>` so they resolve to SDK-compatible versions;
supabase-js v2, TanStack Query v5, zod v3+, **FlashList v2** (note: v2 removed
`estimatedItemSize` and the `FlashList` import is unchanged but props differ
from v1 tutorials).

---

## 3. Architecture — how things connect

```
┌─────────────────────────────── Phone ────────────────────────────────┐
│  Expo app (JavaScript/JSX)                                               │
│                                                                      │
│  app/            screens (expo-router file routes, tab navigator)    │
│  components/     dumb UI (Button, EntryCard, StatusDot …)            │
│  hooks/          TanStack Query hooks (useEntries, useDashboard…)    │
│  lib/api/        THE ONLY place that talks to Supabase               │
│  lib/            supabase.js (client), schemas.js (zod), utils       │
└──────────────┬───────────────────────────────────────────────────────┘
               │ HTTPS, anon key + user JWT (RLS enforced per row)
               │ OAuth: system browser ↔ Supabase Auth ↔ deep-link back
┌──────────────▼───────────────── Supabase project ────────────────────┐
│  Postgres                                                            │
│   ├─ auth.users          (managed by Supabase Auth)                  │
│   ├─ profiles            (auto-created by trigger on signup)         │
│   ├─ entries             (problem | hackathon | skill | cert)        │
│   ├─ projects                                                        │
│   ├─ deployments                                                     │
│   ├─ deployment_checks   (ping history)                              │
│   └─ RPCs: get_dashboard_stats(), search_entries(), list_all_tags()  │
│  Row Level Security ON for every table (users see only their rows)   │
│                                                                      │
│  Edge Function: ping-deployments                                     │
│   • invoked by pg_cron nightly (service role, ALL users' URLs)       │
│   • invoked from the app "Check now" (user JWT → only their URLs)    │
│   • writes deployment_checks rows, updates current_status/uptime_30d │
└──────────────────────────────────────────────────────────────────────┘
```

**Layering rules (enforce in code review):**

1. Screens never import `supabase` directly — only `lib/api/*` does.
2. Screens never hand-roll SQL strings — complex reads go through Postgres RPCs.
3. Every mutation invalidates its query keys (`['entries']`, `['projects']`,
   `['stats']`) so dashboard/timeline refresh themselves.
4. All external input validated by zod schemas from `lib/schemas.js` before insert.

---

## 4. Core data flows

### 4.1 Auth flow

```
Register form (email/password/display_name)
  → supabase.auth.signUp()
  → trigger on_auth_user_created inserts a profiles row automatically
  → session stored in AsyncStorage (survives app restart)
Root layout listens to onAuthStateChange:
  no session  → redirect to /(auth)/login
  session     → render /(tabs) group
Sign out → supabase.auth.signOut() → listener flips back to login.
```

No magic links in v1. OAuth (Google / GitHub) **is** in scope — see §4.1.1 and the
copy-paste recipe in §7.5.

### 4.1.1 OAuth flow (Google / GitHub)

```
Tap "Continue with Google/GitHub"
  → supabase.auth.signInWithOAuth(provider, { redirectTo: <deep link>,
                                              skipBrowserRedirect: true })
  → open returned URL in the system browser (WebBrowser.openAuthSessionAsync)
  → user signs in at the provider → Supabase redirects to our deep link:
       devjourney://oauth#access_token=…&refresh_token=…
  → app parses tokens → supabase.auth.setSession()
  → onAuthStateChange fires → session gate shows the tabs (same as password flow)

First-time OAuth users: the profiles trigger (§5.1) creates their row
automatically, preferring provider metadata (full_name / user_name / avatar_url).
```

Setup lives in provider consoles + the Supabase dashboard (redirect allowlist),
NOT in code — see recipe §7.5 steps 1–4.

### 4.2 Logging an entry (CRUD flow)

```
Add button → type picker (Problem/Hackathon/Skill/Cert)
  → type-specific form rendered from config in lib/entry-config.jsx
  → zod validate → lib/api/entries.createEntry(payload)
  → INSERT INTO entries (RLS stamps user_id = auth.uid())
  → invalidate ['entries'], ['stats']  → timeline + dashboard update
```

### 4.3 Dashboard flow

```
Dashboard mount → GET rpc get_dashboard_stats()
Returns ONE json blob: totals per type, this-month count, problems by
difficulty/platform, entries per month (last 6), active_dates[].
Streak is computed client-side from active_dates (SQL date math is fiddly;
keep it in lib/utils/stats.js where it's unit-testable).
```

### 4.4 Deployment ping flow

```
Nightly (pg_cron 04:00 UTC):
  cron → net.http_post(ping-deployments, Authorization: Bearer CRON_SECRET)
  function detects service-role call → SELECT * FROM deployments (all users)
Manual "Check now":
  app invokes function WITH user JWT → function resolves auth.uid()
  → pings ONLY that user's deployments (fast, scoped)
Per URL: HEAD request, 8s timeout, fallback GET; record ok/status_code/latency
into deployment_checks; update deployments.current_status, last_checked_at,
last_latency_ms, and uptime_30d = avg(ok) over checks in last 30 days.
App renders: green/red/gray StatusDot + "99.2% · 132 ms · 2h ago".
```

---

## 5. Database design

Migrations live in `supabase/migrations/*.sql`, applied with `supabase db push`
(fallback: paste into Dashboard → SQL Editor — fine for a course project).

### 5.1 Extensions & profiles

```sql
-- 0001_init.sql
create extension if not exists pg_trgm;

create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  university   text,
  avatar_url   text,
  bio          text,
  github_url   text,
  created_at   timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_owner_all" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name',
             new.raw_user_meta_data->>'full_name',     -- Google metadata
             new.raw_user_meta_data->>'user_name',     -- GitHub metadata
             split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

### 5.2 Entries — one unified table

**Design decision:** problems, hackathons, skills and certifications are all rows in
ONE `entries` table with a `type` discriminator. Type-specific fields go in a `metadata`
JSONB column whose shape is enforced by zod in the app. This is what makes timeline,
search and stats nearly free (one table scan instead of four unions). Trade-off: some
fields aren't strongly typed in SQL — acceptable here because all writes pass through
zod, and dashboards that need metadata grouping use `metadata->>'field'`.

```sql
-- 0002_entries.sql
create table public.entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  type        text not null check (type in
              ('problem','hackathon','skill','certification')),
  title       text not null,
  notes       text,
  link        text,
  tags        text[] not null default '{}',      -- tech stack / topics
  occurred_on date not null default current_date, -- when it happened
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index entries_user_date_idx  on public.entries (user_id, occurred_on desc);
create index entries_user_type_idx  on public.entries (user_id, type);
create index entries_tags_idx       on public.entries using gin (tags);
create index entries_title_trgm_idx on public.entries using gin (title gin_trgm_ops);
create index entries_notes_trgm_idx on public.entries using gin (notes gin_trgm_ops);

alter table public.entries enable row level security;
create policy "entries_owner_all" on public.entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- keep updated_at fresh
create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at := now(); return new; end; $$;

create trigger entries_touch before update on public.entries
  for each row execute function public.touch_updated_at();
```

`metadata` shapes (validated by zod, documented here for the whole team):

| type | metadata fields |
|---|---|
| `problem` | `platform` ('Codeforces'\|'LeetCode'\|…), `topic` (string), `difficulty` ('easy'\|'medium'\|'hard') |
| `hackathon` | `role` (string), `team_size` (int), `result` ('won'\|'runner-up'\|'finalist'\|'participated'), `place` (int, optional) |
| `skill` | `category` (string), `level` (1–5) |
| `certification` | `issuer` (string), `credential_id` (string, optional), `expires_at` (date, optional) |

### 5.3 Projects, deployments, checks

```sql
-- 0003_projects.sql  (applied in M4)
create table public.projects (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  name              text not null,
  description       text,
  status            text not null default 'building'
                    check (status in ('idea','building','shipped','archived')),
  repo_url          text,
  tags              text[] not null default '{}',
  completed_on      date,
  related_entry_ids uuid[] not null default '{}',  -- "ties everything together"
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
alter table public.projects enable row level security;
create policy "projects_owner_all" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index projects_user_idx on public.projects (user_id, created_at desc);

create table public.deployments (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade, -- denormalized: keeps RLS a one-liner
  label           text not null default 'production',
  url             text not null,
  provider        text,                       -- vercel | netlify | vps | other
  current_status  text not null default 'unknown'
                  check (current_status in ('up','down','unknown')),
  last_checked_at timestamptz,
  last_latency_ms integer,
  uptime_30d      numeric(5,2),
  created_at      timestamptz not null default now()
);
alter table public.deployments enable row level security;
create policy "deployments_owner_all" on public.deployments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index deployments_project_idx on public.deployments (project_id);

create table public.deployment_checks (
  id            bigint generated always as identity primary key,
  deployment_id uuid not null references public.deployments(id) on delete cascade,
  checked_at    timestamptz not null default now(),
  ok            boolean not null,
  status_code   integer,
  latency_ms    integer,
  error         text
);
alter table public.deployment_checks enable row level security;
create policy "checks_owner_read" on public.deployment_checks
  for select using (exists (
    select 1 from public.deployments d
    where d.id = deployment_id and d.user_id = auth.uid()
  ));
create index checks_dep_time_idx on public.deployment_checks (deployment_id, checked_at desc);
```

### 5.4 RPCs

```sql
-- 0004_rpcs.sql  (built in M3)
create or replace function public.get_dashboard_stats() returns jsonb
language sql stable security invoker as $$
  select jsonb_build_object(
    'totals', (select jsonb_build_object(
        'all',      count(*),
        'problem',  count(*) filter (where type='problem'),
        'hackathon',count(*) filter (where type='hackathon'),
        'skill',    count(*) filter (where type='skill'),
        'certification', count(*) filter (where type='certification'))
      from entries where user_id = auth.uid()),
    'this_month', (select count(*) from entries
      where user_id = auth.uid()
        and occurred_on >= date_trunc('month', current_date)),
    'problems_by_difficulty', (select coalesce(jsonb_object_agg(difficulty, c), '{}'::jsonb)
      from (select metadata->>'difficulty' difficulty, count(*) c from entries
            where user_id = auth.uid() and type='problem'
            group by 1) t),
    'problems_by_platform', (select coalesce(jsonb_object_agg(platform, c), '{}'::jsonb)
      from (select metadata->>'platform' platform, count(*) c from entries
            where user_id = auth.uid() and type='problem'
            group by 1) t),
    'entries_per_month', (select coalesce(
        jsonb_agg(jsonb_build_object('month', to_char(m, 'YYYY-MM'), 'count', c)
                  order by m), '[]'::jsonb)
      from (select date_trunc('month', occurred_on) m, count(*) c from entries
            where user_id = auth.uid()
              and occurred_on >= current_date - interval '6 months'
            group by 1) t),
    'active_dates', (select coalesce(array_agg(d order by d), '{}')
      from (select distinct occurred_on d from entries
            where user_id = auth.uid()) t),
    'project_count', (select count(*) from projects where user_id = auth.uid()),
    'live_deployments', (select count(*) from deployments
      where user_id = auth.uid() and current_status = 'up')
  );
$$;

create or replace function public.search_entries(q text) returns setof entries
language sql stable security invoker as $$
  select * from entries
  where user_id = auth.uid()
    and (title ilike '%' || q || '%' or notes ilike '%' || q || '%')
  order by occurred_on desc
  limit 100;
$$;

create or replace function public.list_all_tags() returns text[]
language sql stable security invoker as $$
  select coalesce(array_agg(distinct t), '{}')
  from entries, unnest(tags) t where user_id = auth.uid();
$$;
```

---

## 6. App structure & conventions

```
DevJourney/
├─ app/                          # expo-router routes
│  ├─ _layout.jsx                # providers: QueryClient, session gate, theme
│  ├─ (auth)/login.jsx
│  ├─ (auth)/register.jsx
│  ├─ (tabs)/
│  │  ├─ _layout.jsx             # bottom tabs: Home · Timeline · ＋ · Projects · Me
│  │  ├─ index.jsx               # Dashboard
│  │  ├─ timeline.jsx            # unified feed + search/filters
│  │  ├─ projects/index.jsx
│  │  ├─ projects/[id].jsx       # detail + deployments + uptime
│  │  └─ profile.jsx             # account info, sign out, (edit profile)
│  ├─ add.jsx                    # modal: entry type picker → form
│  ├─ entry/[id]/edit.jsx
│  └─ project/new.jsx
├─ components/                   # Button, Input, Card, TagChip, EntryCard,
│                                # StatCard, MiniBars, StatusDot, EmptyState…
├─ hooks/                        # useEntries, useDashboardStats, useProjects,
│                                # useDeployments, useSession, useDebounce
├─ lib/
│  ├─ supabase.js                # ONLY file creating the client
│  ├─ oauth.js                   # OAuth helpers (browser round-trip + token parse)
│  ├─ schemas.js                 # ALL zod schemas (shared by forms + api)
│  ├─ entry-config.jsx           # per-type field definitions driving forms/cards/icons
│  ├─ api/entries.js             # data layer: entries
│  ├─ api/projects.js            # data layer: projects + deployments
│  └─ utils/stats.js, date.js
├─ supabase/
│  ├─ migrations/*.sql
│  └─ functions/ping-deployments/index.js
├─ scripts/seed.js               # demo data generator (used by M2/M3/M4)
├─ eas.json
└─ HLD.md                        # ← this file
```

**Conventions**

- Files `kebab-case.js(x)`, components/types `PascalCase`, everything else `camelCase`.
- Commits: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
- Branches per milestone: `m1-foundation`, `m2-logging`, `m3-insights`, `m4-projects-release`.
- Env vars MUST be prefixed `EXPO_PUBLIC_` (only way Expo exposes them) and `.env`
  stays out of git (`.env.example` committed with placeholders).
- UI follows **DESIGN.md** (tokens, component specs, copy voice); `theme.js`
  mirrors its front-matter tokens 1:1.
- Query keys: `['entries', filters]`, `['entry', id]`, `['stats']`,
  `['projects']`, `['project', id]`, `['tags']`.

---

## 7. Key implementation recipes (copy-adapt, don't reinvent)

### 7.1 Supabase client — `lib/supabase.js`

```js
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!url || !anonKey) {
  throw new Error('Missing Supabase env vars — copy .env.example to .env.');
}

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,   // required on React Native
  },
});
```

### 7.2 Session gate — `app/_layout.jsx`

```jsx
const { session, loading } = useSession(); // hooks/useSession.js — shared auth state

if (loading) return <Splash />;
return (
  <QueryClientProvider client={queryClient}>
    <StatusBar style="light" />
    <Stack screenOptions={{ headerShown: false }}>
      {/* expo-router v5 (SDK 53) has no Stack.Protected: gate in the group
          layouts instead. (tabs)/_layout.jsx redirects to login when signed
          out; (auth)/_layout.jsx redirects to tabs when signed in. */}
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  </QueryClientProvider>
);
```

(Implemented via the redirect pattern: `useSession()` + `<Redirect href="/(auth)/login" />`
in `(tabs)/_layout.jsx`, and the inverse in `(auth)/_layout.jsx`.)

### 7.3 Paginated timeline — `hooks/useEntries.js`

```js
export function useEntries(filters) {
  return useInfiniteQuery({
    queryKey: ['entries', filters],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      let q = supabase
        .from('entries')
        .select('*')
        .order('occurred_on', { ascending: false })
        .range(pageParam, pageParam + PAGE_SIZE - 1);
      if (filters.types?.length) q = q.in('type', filters.types);
      if (filters.tags?.length)  q = q.contains('tags', filters.tags);
      if (filters.from) q = q.gte('occurred_on', filters.from);
      if (filters.to)   q = q.lte('occurred_on', filters.to);
      if (filters.q)    q = q.or(`title.ilike.%${filters.q}%,notes.ilike.%${filters.q}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    getNextPageParam: (last, all, lastOffset) =>
      last.length === PAGE_SIZE ? lastOffset + PAGE_SIZE : undefined,
  });
}
```

### 7.4 Edge Function — `supabase/functions/ping-deployments/index.js`

```js
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const admin = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));

  // Cron calls carry CRON_SECRET; app calls carry the user's JWT.
  const auth = req.headers.get('Authorization') || '';
  const isCron = auth === `Bearer ${Deno.env.get('CRON_SECRET')}`;

  let userId = null;
  if (!isCron) {
    const token = auth.replace('Bearer ', '');
    const { data } = await admin.auth.getUser(token);
    userId = data.user?.id ?? null;
    if (!userId) return new Response('Unauthorized', { status: 401 });
  }

  let query = admin.from('deployments').select('*');
  if (userId) query = query.eq('user_id', userId);
  const { data: targets = [] } = await query;

  await Promise.allSettled(targets.map(async (dep) => {
    const started = Date.now();
    let ok = false, statusCode = null, error = null;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(dep.url,
        { method: 'HEAD', signal: ctrl.signal, redirect: 'follow' });
      clearTimeout(timer);
      statusCode = res.status;
      ok = res.ok;
    } catch (e) { error = String(e); }
    const latency = Date.now() - started;

    await admin.from('deployment_checks').insert(
      { deployment_id: dep.id, ok, status_code: statusCode,
        latency_ms: latency, error });

    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data: win } = await admin.from('deployment_checks')
      .select('ok').eq('deployment_id', dep.id).gte('checked_at', since);
    const ups = (win ?? []).filter((c) => c.ok).length;
    const uptime = win && win.length ? (100 * ups) / win.length : null;

    await admin.from('deployments').update({
      current_status: ok ? 'up' : 'down',
      last_checked_at: new Date().toISOString(),
      last_latency_ms: latency,
      ...(uptime !== null ? { uptime_30d: Number(uptime.toFixed(2)) } : {}),
    }).eq('id', dep.id);
  }));

  return Response.json({ pinged: targets.length });
});
```

Schedule nightly (run once in SQL editor):

```sql
select cron.schedule('devjourney-ping', '0 4 * * *', $$
  select net.http_post(
    url     := 'https://<PROJECT_REF>.supabase.co/functions/v1/ping-deployments',
    headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>')
  );
$$);
```

Set `CRON_SECRET` via `supabase secrets set CRON_SECRET=...` and mirror the same
value into the cron call above. If `net.http_post`/`cron` aren't enabled on the
free tier, the in-app "Check now" button is the guaranteed fallback — wire it first.

### 7.5 OAuth sign-in (Google / GitHub)

**One-time configuration**

1. **Provider consoles** — create OAuth credentials with callback URL
   `https://<PROJECT_REF>.supabase.co/auth/v1/callback`:
   - Google Cloud Console → APIs & Services → Credentials → OAuth client ID,
     type **Web application** (not iOS/Android — Supabase brokers the flow).
   - GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
2. **Supabase Dashboard → Authentication → Providers** — enable Google & GitHub,
   paste each client ID + secret (secrets live here ONLY, never in the app).
3. **Authentication → URL Configuration → Redirect URLs** — allowlist
   `devjourney://**` (add your `exp://` dev URL too only if experimenting in
   Expo Go; remove it before release).
4. **`app.json`** — set `"scheme": "devjourney"`.

**`lib/oauth.js`**

```js
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { supabase } from './supabase';

/** Reads tokens from the redirect URL — handles both `#fragment` (implicit
 *  flow, the supabase-js default) and `?query` shapes. */
function paramsFromUrl(url) {
  const raw = url.includes('#') ? url.split('#')[1] : (url.split('?')[1] ?? '');
  return Object.fromEntries(new URLSearchParams(raw));
}

export async function signInWithProvider(provider) {
  const redirectTo = Linking.createURL('oauth');
  // ^ devjourney://oauth in dev/prod builds (exp://…/--/oauth inside Expo Go)

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true }, // WE open the browser
  });
  if (error || !data?.url) throw error ?? new Error('No OAuth URL');

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success' || !result.url) return; // user cancelled — no-op

  const { access_token, refresh_token } = paramsFromUrl(result.url);
  if (!access_token || !refresh_token) throw new Error('Tokens missing in redirect');

  const { error: sessionError } = await supabase.auth.setSession({
    access_token, refresh_token,
  });
  if (sessionError) throw sessionError;
  // onAuthStateChange in _layout.jsx picks this up → tabs render. Done.
}
```

Login/Register render `<OAuthButtons />` (two labeled buttons + an "or continue
with email" divider) calling `signInWithProvider`, wrapped in a loading state,
with a friendly alert on error.

**Gotchas**

- Keep supabase-js's **default implicit flow** — PKCE would need a server-side
  code-exchange endpoint we don't want to run.
- Tokens arrive in the URL **fragment**, not query params; `paramsFromUrl` handles
  both so provider quirks can't break parsing.
- **Expo Go is unreliable for OAuth** (especially on iOS, due to system-browser
  rules). Build email/password first — it works everywhere — and verify OAuth in a
  **development build** (`npx expo run:ios|android`, or the EAS `development`
  profile set up in M4).
- First-time OAuth users get a `profiles` row automatically via the signup trigger
  (§5.1 now prefers `full_name` / `user_name` / `avatar_url` from provider metadata).
- Apple sign-in is deferred to Phase 2 (paid Apple Developer account required).

---

## 8. Local setup (every teammate runs once)

```bash
# 1. App — folder already contains README.md/HLD.md, so scaffold in a sibling and move in
cd ~/Documents/Code/IUT-projects
npx create-expo-app@latest devjourney-app     # choose the DEFAULT template, then delete .tsx demos — project is JavaScript/JSX
cp -R devjourney-app/. DevJourney/ && rm -rf devjourney-app
cd DevJourney && npm install
git init && git add -A && git commit -m "chore: scaffold expo app"
# if the team repo has no remote yet: create it on GitHub, then
# git remote add origin <url> && git push -u origin main

# 2. Deps (let Expo pick compatible versions)
npx expo install @supabase/supabase-js react-native-url-polyfill \
  @react-native-async-storage/async-storage @tanstack/react-query \
  react-hook-form zod @hookform/resolvers @shopify/flash-list dayjs \
  expo-web-browser expo-linking

# 3. Env
cp .env.example .env   # fill EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY from Dashboard → Settings → API

# 4. Run
npx expo start         # press i (iOS sim) / a (Android) / scan QR with Expo Go
```

Supabase side: create one **shared** project (free tier) at supabase.com; Owner stores
credentials in the team password manager — never in git. Apply migrations in order
(`supabase db push` after `supabase link`, or SQL Editor paste).
Auth settings to flip once in Dashboard → Authentication: disable "Confirm email"
(see M1 pre-flight).

---

## 9. Testing & QA strategy (course-realistic)

- **Static:** ESLint (`npm run lint`) must pass before any handoff. There is NO
  typecheck gate — the project is JavaScript (a successful `npx expo export`
  serves as the compile check).
- **Unit (light, jest-expo):** only pure functions — `lib/utils/stats.js` (streaks,
  grouping) and zod schemas. Don't build a UI-test harness.
- **Manual regression:** each milestone below has an acceptance checklist; the next
  person runs it before starting their work (it doubles as the handoff review).
- **OAuth matrix:** Google + GitHub × login/signup × success/cancel/failure,
  executed against a development build (recipe 7.5 gotchas explain why not Expo Go).
- **Data sanity:** compare on-screen dashboard numbers against the same SQL run in
  the Supabase SQL editor on seeded data — catches query/RPC drift.

---

## 10. Milestones — the 4-person relay

Sequential relay: **one person owns one milestone**, finishes it fully, merges to
`main`, demos it, and the next person continues from that working base. Assumed pace:
**~2 weeks part-time per milestone (~8-week project)** — compress/stretch to fit the
course deadline; task counts are already balanced (13/13/12/13).

Global Definition of Done for every milestone: lint clean + jest passing +
`expo export` succeeding, app boots on
a real device/simulator, acceptance criteria demonstrated live, `main` updated via PR,
tag pushed (`m<N>-done`), 10-line handoff note appended to `HANDOFF.md`
(what works / known issues / gotchas found).

---

### 🟦 Milestone 1 — Foundation & Auth · **Person A**

> Leaves behind: a styled running shell with working accounts — email/password
> **and** Google/GitHub OAuth. Everyone else builds screens inside this shell.
> Visual ground rules come from **DESIGN.md** (same folder) — read it before Task 4.

**Pre-flight — the 3 human-owned steps (do BEFORE starting; an agent cannot do these):**

1. Create the shared Supabase project (free tier) and put `EXPO_PUBLIC_SUPABASE_URL`
   / `_ANON_KEY` straight into `.env`. In Dashboard → Authentication turn **off**
   "Confirm email" — v1 has no verification flow, and with it ON `signUp()` returns
   no session and login appears broken.
2. Create the Google Cloud + GitHub OAuth credentials (recipe 7.5 steps 1–2) and
   paste client IDs/secrets into the Supabase dashboard.
3. Provide an iOS simulator / Android device for the acceptance pass.

*Agent-runnable fallback:* if no human is available mid-run, develop against a
**local Supabase stack** instead — `brew install supabase/tap/supabase && supabase
init && supabase start` yields a local URL/anon key and `supabase db reset` applies
everything in `supabase/migrations/` automatically; swap in cloud credentials and
re-push migrations at handoff. OAuth verification (needs step 2) may then slip to
the next person while the OAuth UI ships behind the loading/error path.

> **M1 STATUS:** code complete & pushed (`m1-done` tag on branch). Remaining human
> steps: apply `0001_init.sql` to the shared project · finish OAuth provider
> config · on-device acceptance pass. Details in `HANDOFF.md`.

| # | Task | Files |
|---|---|---|
| 1 | ✅ DONE — Scaffold Expo app (**JavaScript/JSX**, not TS); tooling: Prettier + ESLint flat config, path-alias `jsconfig.json` (`@/*` → repo root), scripts (`lint`, `test`, `format`); jest-expo wired with schema tests | repo root, `package.json`, `jsconfig.json`, `eslint.config.js`, `.prettierrc`, `jest.config.js` |
| ✅ 3 | Folder skeleton + placeholder tab screens (Home/Timeline/＋/Projects/Me) wired in `(tabs)/_layout.jsx` | `app/**` |
| ✅ 4 | Theme tokens (colors, spacing, radius) + primitives: `Screen`, `Text`, `Button`, `Input`, `Card`, `TagChip`, `EmptyState`, `Loading` — every value copied from **DESIGN.md** (single source of visual truth); later milestones import tokens, never hardcode colors | `theme.js`, `components/ui/*` |
| 5 | Create shared Supabase project; commit `.env.example`; document key setup in README | `.env.example`, `README.md` |
| ✅ 6 | `lib/supabase.js` exactly as recipe 7.1 (AsyncStorage + polyfill) | `lib/supabase.js` |
| ✅ 7 | Migration `0001_init.sql` (extensions, profiles, signup trigger) written — ⚠️ NOT yet applied to the shared cloud project (SQL Editor or `supabase db push`) | `supabase/migrations/0001_init.sql` |
| ✅ 8 | Login + Register screens (react-hook-form + zod: email/password ≥6 chars/display_name) | `app/(auth)/*`, `lib/schemas.js` |
| ✅ 9 | Session gate in root layout (recipe 7.2) **+** QueryClientProvider defaults (staleTime 30s, retry 1) | `app/_layout.jsx`, `lib/query.js` |
| ✅ 10 | OAuth groundwork (recipe 7.5): scheme + redirect allowlist + `lib/oauth.js` helper **done**; ⚠️ provider-console credentials & Supabase provider config remain (human step) | `app.json`, `lib/oauth.js` |
| 🔶 11 | OAuth UI: "Continue with Google / Continue with GitHub" buttons with loading + cancel/error handling — **code done**; dev-build verification pending provider config | `app/(auth)/*`, `components/ui/OAuthButtons.jsx` |
| ✅ 12 | README: dev setup from clean clone → running app; commit conventions section | `README.md` |
| 🔶 13 | Full auth regression pass (password + OAuth matrix) on device + simulator — lint/jest/export gates green, on-device pass pending; tag `m1-done` pushed | — |

**Acceptance:** fresh clone → `npm i` → `.env` → `expo start` boots to login;
register creates `auth.users` AND a `profiles` row (verify in dashboard); killing and
reopening the app keeps the session; sign out returns to login.
**Continue with Google/GitHub** completes in the system browser and lands the user
signed in with a `profiles` row created — verified on a **development build**.

---

### 🟩 Milestone 2 — Data Model & Entry Logging · **Person B**

> Inherits the shell; leaves behind: full CRUD for all 4 entry types + seed data.

**Pre-flight — human-owned steps (do BEFORE starting):**

1. Run Milestone 1's acceptance checklist yourself (relay rule, §11).
2. Provide a way to apply migrations to the *shared* cloud project: dashboard/
   SQL-editor access, or `SUPABASE_ACCESS_TOKEN` + DB password so
   `supabase link && supabase db push` works from the CLI.
3. Nothing else — everything below is agent-runnable.

*Agent-runnable fallback:* develop against a local stack (`supabase start`, see M1)
and hand `0002_entries.sql` to the owner to push at handoff.

**Seed-script contract:** `scripts/seed.js` reads `SEED_SERVICE_KEY` (the
service-role JWT from Dashboard → Settings → API, stored ONLY in `.env`, never
with an `EXPO_PUBLIC_` prefix), creates its own `demo@devjourney.app` user via
`auth.admin.createUser()`, then inserts rows as that user. Run: `npx tsx scripts/seed.js`.
Date inputs need `npx expo install @react-native-community/datetimepicker` (not in
the §8 core list).

| # | Task | Files |
|---|---|---|
| 1 | Migration `0002_entries.sql` (recipe 5.2) applied | `supabase/migrations/0002_entries.sql` |
| 2 | `lib/schemas.js`: zod schemas per entry type incl. per-type metadata object schemas | `lib/schemas.js` |
| 3 | `lib/entry-config.jsx`: per-type field defs, icons, colors — forms & cards both render FROM this (single source of truth) | `lib/entry-config.jsx` |
| 4 | `lib/api/entries.js`: `listEntries/createEntry/updateEntry/deleteEntry` (RLS-safe; payload shapes enforced by zod) | `lib/api/entries.js` |
| 5 | `hooks/useEntries.js` (infinite query, recipe 7.3) + `useEntryMutations` with cache invalidation | `hooks/*` |
| 6 | `app/add.jsx`: type-picker modal → dynamic form driven by entry-config | `app/add.jsx` |
| 7 | `TagInput` component: chips, free entry, autocomplete from `list_all_tags()` | `components/TagInput.jsx` |
| 8 | `EntryCard` (type icon/color, title, date, tags, link icon) | `components/EntryCard.jsx` |
| 9 | Browse-by-type screen (segmented filter All/Problems/Hackathons/Skills/Certs) with FlashList | `app/(tabs)/timeline.jsx` (v1: list only) |
| 10 | Edit (`app/entry/[id]/edit.jsx`) + delete (confirm alert) with optimistic remove | `app/entry/**` |
| 11 | Form UX: field errors, submit disabled while pending, error toast on failure | `components/ui/Form*` |
| 12 | `scripts/seed.js`: generate ≥60 realistic rows (all types, spread over 6 months, varied platforms/tags/difficulties) | `scripts/seed.js` |
| 13 | CRUD regression + RLS spot-check (second account sees zero rows); tag `m2-done` | — |

**Acceptance:** all four types can be logged/edited/deleted on device with validation
working; bad payloads rejected by zod before hitting network; seeded data visible;
two-account test confirms isolation. **Seed data stays in the DB for M3/M4.**

---

### 🟨 Milestone 3 — Dashboard, Timeline & Search · **Person C**

> Inherits rich data; leaves behind: the "wow" screens that justify the app.

**Pre-flight — human-owned steps (do BEFORE starting):**

1. Run Milestone 2's acceptance checklist yourself (relay rule, §11).
2. Same migration-access requirement as M2, for applying `0004_rpcs.sql` to the
   shared project (dashboard access or CLI token). Local-stack fallback identical.
3. Nothing else — screens, hooks and tests below are fully agent-runnable.

| # | Task | Files |
|---|---|---|
| 1 | Migration `0004_rpcs.sql`: `get_dashboard_stats`, `search_entries`, `list_all_tags` | `supabase/migrations/0004_rpcs.sql` |
| 2 | `hooks/useDashboardStats` + Dashboard screen: stat cards (per-type totals, this-month, projects, live deploys) | `hooks/useDashboardStats.js`, `app/(tabs)/index.jsx` |
| 3 | `MiniBars` (View-width bar chart) + breakdown sections: problems by difficulty & platform | `components/MiniBars.jsx` |
| 4 | Entries-per-month chart + activity streak (`lib/utils/stats.js`: consecutive-day count ending today/yesterday; **unit tests**) | `lib/utils/stats.js`, `__tests__/stats.test.js` |
| 5 | Timeline v2: true unified feed, sticky month headers, infinite scroll via FlashList `onEndReached` | `app/(tabs)/timeline.jsx` |
| 6 | Pull-to-refresh + skeleton loaders + empty states on every screen | various |
| 7 | Debounced search box (`useDebounce`) wired to `search_entries` RPC | `hooks/useDebounce.js`, timeline |
| 8 | Filter bar: type chips, tag chips (from `list_all_tags()`), date-range sheet; composes with search | `components/FilterBar.jsx` |
| 9 | Tap-through: timeline card → edit screen; dashboard card → pre-filtered timeline (e.g., tap "42 problems" → problems only) | navigation wiring |
| 10 | Performance pass: memoized rows, stable keys, no refetch loops (React Query devtools check) | various |
| 11 | Dashboard-vs-SQL sanity check on seed data (numbers must match exactly) | — |
| 12 | Regression + polish sweep; tag `m3-done` | — |

**Acceptance:** dashboard matches SQL ground truth; search + type + tag + date filters
combine correctly; scrolling 500+ rows stays smooth; streak logic proven by tests.

---

### 🟥 Milestone 4 — Projects, Deployment Tracking & Release · **Person D**

> Finishes the product: projects tie entries together, deployments get real uptime, ship it.

**Pre-flight — human-owned steps (do BEFORE starting):**

1. Run Milestone 3's acceptance checklist yourself (relay rule, §11).
2. Expo account: `eas login` once (or provide `EXPO_TOKEN`) — free tier suffices.
3. Supabase management access for tasks M4-7/M4-8: deploy the Edge Function and set
   the `CRON_SECRET` secret (`supabase functions deploy`, `supabase secrets set`),
   and enable **pg_cron** + **pg_net** in Dashboard → Database → Extensions
   (one-time clicks; not possible via migration on hosted free tier).
4. Release scope (locked): v1 ships an **Android APK** (sideload, no account) +
   an **iOS simulator build** (no code signing needed). App Store / TestFlight
   distribution is Phase 2 — requires a paid Apple Developer account.
5. Optional: a 1024×1024 icon PNG; otherwise generate a placeholder (terminal
   prompt glyph on DESIGN.md's background color).

*Agent-runnable fallback:* everything except items 2–3. Test the function locally
(`supabase functions serve` + local stack), prepare the cron-scheduling SQL for the
owner to run, queue EAS builds once credentials arrive.

| # | Task | Files |
|---|---|---|
| 1 | Migration `0003_projects.sql` (recipe 5.3) applied | `supabase/migrations/0003_projects.sql` |
| 2 | Zod schemas + `lib/api/projects.js` (projects & deployments CRUD) + hooks | `lib/schemas.js`, `lib/api/projects.js`, `hooks/useProjects.js` |
| 3 | Projects list screen (status chip, tags, deploy-status dots) | `app/(tabs)/projects/index.jsx` |
| 4 | Project create/edit form + related-entries picker (multi-select over user's entries) | `app/project/new.jsx`, `components/EntryPicker.jsx` |
| 5 | Project detail: overview, related entries slice, deployments section | `app/(tabs)/projects/[id].jsx` |
| 6 | Add/edit deployment form (URL validation, provider select, label) | `components/DeploymentForm.jsx` |
| 7 | Edge Function `ping-deployments` (recipe 7.4), tested locally with `supabase functions serve` | `supabase/functions/ping-deployments/**` |
| 8 | Deploy function + `CRON_SECRET` secret; schedule via pg_cron; verify a check row appears without the app open | SQL, dashboard |
| 9 | "Check now" button invoking the function with user JWT; `StatusDot` (green/red/gray, pulse while checking) | `components/StatusDot.jsx` |
| 10 | Uptime display: `% · latency · last checked` + last-10-checks mini list per deployment | `[id].jsx` |
| 11 | App identity: icon, splash, bundle ids (`com.<team>.devjourney`) | `app.json` |
| 12 | EAS: `eas.json` (development/preview/production), build & install preview APK/IPA on a real phone | `eas.json` |
| 13 | Final docs: rewrite README (screenshots, setup, architecture pointer to HLD), demo script, known-issues list; tag `v1.0` | `README.md` |

**Acceptance:** adding a deployment to a dead URL turns its dot red on next check;
nightly cron inserts rows with app closed; uptime % plausible after several days of
seeded/manual checks; production EAS build installs and passes the full M1–M4 smoke
walkthrough end-to-end.

---

## 11. Handoff protocol (between every milestone)

1. Owner opens a PR from `m<N>-*` → `main`; **next milestone's person reviews it**
   (reading the code is the cheapest possible onboarding).
2. Merge, push tag, record a 2-minute demo video (post to the team channel).
3. Append to `HANDOFF.md`: ✅ working features · ⚠️ known issues/workarounds ·
   🔑 anything only the owner knows (e.g., where the CRON_SECRET lives).
4. Next owner: pull `main`, run the previous milestone's acceptance checklist
   themselves, *then* start coding.
5. If a milestone slips >3 days, the team re-scopes by cutting the lowest-numbered
   remaining "polish" tasks — never by skipping schema/migration tasks (later
   milestones compile against them).

**Safe parallel lane (optional):** Task M4-7 (the Edge Function) touches no app code.
If deadlines tighten, Person D can write/test it against staging data while M3 is
still running, then merge the UI half afterward.

---

## 12. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Expo SDK / dependency version drift breaks tutorials | Pin everything at kickoff (`npx expo install`); never mix `npm install` for RN packages. |
| Free-tier Supabase project pauses after ~1 week of inactivity | Someone opens the app weekly; set a recurring reminder. Owner keeps recovery codes. |
| pg_cron + net extension unavailable/flaky on free tier | "Check now" button is the primary guaranteed path; cron is an enhancement. Wire M4-9 before M4-8. |
| Knowledge silos → handoff failures | Review-your-predecessor's-PR rule + HANDOFF.md + demo videos (§11). |
| OAuth deep-link quirks (Expo Go flakiness, provider console misconfig) | Follow recipe 7.5 exactly; verify in a development build; email/password remains the guaranteed fallback. |
| Scope creep (resume bullets, portfolio, Apple sign-in…) | Frozen in §1 Non-goals until v1 ships; Phase 2 list below. |
| Merge conflicts from simultaneous work | Relay model means one writer at a time; any parallel lane is confined to `supabase/functions/`. |

---

## 13. Phase 2 backlog (post-v1, explicitly deferred)

1. **Resume bullet engine** — deterministic templates per entry type ("Solved 120+
   Codeforces problems across DP and graphs"), editable, Markdown export; optional
   LLM-polish endpoint as an Edge Function.
2. **Public portfolio page** — small Next.js site reading published rows (add a
   `public_slug` + selective public-read RLS policies; nothing else changes).
3. GitHub import (auto-log merged PRs), CP-platform API sync, offline queue with
   mutation retry, home-screen widget with streak.
4. Apple sign-in (needs a paid Apple Developer account) and profile editing
   (avatar upload to Supabase Storage).

---

## 14. Implementation order recap (for the building agent)

```
M1 Person A: scaffold → ui kit → supabase client → auth (password + OAuth) → shell  [tag m1-done]
M2 Person B: entries schema → zod → api layer → forms → CRUD → seed [tag m2-done]
M3 Person C: stats RPC → dashboard → timeline → search/filters      [tag m3-done]
M4 Person D: projects → deployments → ping fn + cron → EAS release  [tag v1.0]
```

Every screen you build should look like it belongs to one app: use the M1 theme
tokens and UI primitives everywhere, route all Supabase access through `lib/api/`,
and keep the seed script growing as the schema grows — it is the demo.
