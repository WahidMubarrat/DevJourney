---
version: alpha
name: DevJourney Terminal
description: A midnight terminal for logging your dev life — deep navy surfaces, emerald prompt-green actions, four syntax-highlighted entry types, and playful git-flavored microcopy.
colors:
  background: "#0B1220"
  surface: "#131C2E"
  surface-hover: "#1B2537"
  border: "#26324A"
  text-primary: "#E6EDF7"
  text-secondary: "#93A0B4"
  text-disabled: "#5B6577"
  primary: "#10B981"
  primary-pressed: "#0DA271"
  on-primary: "#05231A"
  danger: "#F87171"
  warning: "#FBBF24"
  info: "#60A5FA"
  type-problem: "#60A5FA"
  type-hackathon: "#A78BFA"
  type-skill: "#A3E635"
  type-certification: "#FBBF24"
  status-up: "#34D399"
  status-down: "#F87171"
  status-unknown: "#64748B"
typography:
  display:
    fontFamily: System
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: "-0.01em"
  h1:
    fontFamily: System
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
  h2:
    fontFamily: System
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
  body-md:
    fontFamily: System
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
  label:
    fontFamily: System
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
  caption:
    fontFamily: System
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  mono-stat:
    fontFamily: Mono
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
rounded:
  xs: 6px
  sm: 10px
  md: 14px
  lg: 18px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: 14px
    height: 48px
  button-primary-pressed:
    backgroundColor: "{colors.primary-pressed}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: 14px
    height: 48px
  button-primary-disabled:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.sm}"
    padding: 14px
    height: 48px
  button-secondary:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: 14px
    height: 48px
  button-oauth:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: 14px
    height: 48px
  input-field:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 12px
    height: 48px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: 16px
  stat-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: 16px
  stat-value:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.mono-stat}"
  entry-chip-problem:
    backgroundColor: "#1A2332"
    textColor: "{colors.type-problem}"
    rounded: "{rounded.full}"
    padding: 6px
  entry-chip-hackathon:
    backgroundColor: "#1D1A33"
    textColor: "{colors.type-hackathon}"
    rounded: "{rounded.full}"
    padding: 6px
  entry-chip-skill:
    backgroundColor: "#1B2617"
    textColor: "{colors.type-skill}"
    rounded: "{rounded.full}"
    padding: 6px
  entry-chip-certification:
    backgroundColor: "#2B2312"
    textColor: "{colors.type-certification}"
    rounded: "{rounded.full}"
    padding: 6px
  tag-chip:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 6px
  tag-chip-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 6px
  tab-active:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    typography: "{typography.caption}"
  tab-inactive:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.caption}"
  fab-add:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 56px
  status-dot-up:
    backgroundColor: "{colors.status-up}"
    size: 10px
    rounded: "{rounded.full}"
  status-dot-down:
    backgroundColor: "{colors.status-down}"
    size: 10px
    rounded: "{rounded.full}"
  status-dot-unknown:
    backgroundColor: "{colors.status-unknown}"
    size: 10px
    rounded: "{rounded.full}"
  toast-success:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: 12px
  toast-error:
    backgroundColor: "#2E1B1E"
    textColor: "{colors.danger}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: 12px
  skeleton:
    backgroundColor: "{colors.surface-hover}"
    rounded: "{rounded.xs}"
  empty-state:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.body-md}"
---

# DevJourney Terminal — Design System

## Overview

DevJourney looks like a **terminal at midnight**: deep navy-black surfaces, one
emerald "prompt green" reserved for everything the user can *do*, and the four
entry types syntax-highlighted like code. If GitHub Dark and a code editor had a
calendar app, this would be it. Personality comes from three places — the
terminal palette, monospace numerals for every statistic, and playful
git-flavored microcopy ("No commits yet 🌱"). Everything else stays quiet so the
user's data is the loudest thing on screen.

**The one rule that keeps this coherent:** emerald (`primary`) means *action*
(buttons, FAB, active tabs, active filters, streak flame). Type colors mean
*data* (what kind of thing an entry is). Status colors mean *health* (deployment
uptime). Never borrow from one bucket for another.

## Colors

| Token | Hex | Role |
|---|---|---|
| `background` | `#0B1220` | App background, behind everything |
| `surface` | `#131C2E` | Cards, sheets, inputs' container |
| `surface-hover` | `#1B2537` | Pressed states, inputs, skeletons, secondary buttons |
| `border` | `#26324A` | 1px hairlines on cards/sheets (no shadows) |
| `text-primary` | `#E6EDF7` | Headlines, body, entry titles |
| `text-secondary` | `#93A0B4` | Timestamps, captions, empty states |
| `text-disabled` | `#5B6577` | Disabled controls only |
| `primary` | `#10B981` | **Action only:** CTAs, FAB, active tab/filter, streak 🔥 |
| `on-primary` | `#05231A` | Text/icons on emerald — always this dark green, NEVER white |
| `type-problem` | `#60A5FA` | CP problems (blue, like a link) |
| `type-hackathon` | `#A78BFA` | Hackathons (purple) |
| `type-skill` | `#A3E635` | Skills (lime — see note) |
| `type-certification` | `#FBBF24` | Certifications (amber) |
| `status-up` / `-down` / `-unknown` | `#34D399` / `#F87171` / `#64748B` | Deployment health dots only |
| `warning` / `info` | `#FBBF24` / `#60A5FA` | Reserved semantic colors (v1: unused by components; `info` doubles as type-problem) |

**Why skills are lime, not emerald:** the user chose green twice (accent +
skills). Emerald is the action color; giving it also to skill rows would make
every skill look tappable. Lime `#A3E635` reads as "green family" while staying
clearly distinct from CTA green.

**Contrast rules (non-negotiable):**

- Text on `primary` buttons is `on-primary` (dark green-black). White-on-emerald
  fails WCAG AA (~2.5:1); dark-on-emerald passes (~10:1).
- All four type colors are safe as **text** on `background`/`surface`; they are
  also used as icon-tint and left-accent colors on entry cards.
- `text-secondary` is the dimmest color allowed on any interactive surface;
  nothing user-must-read goes darker.
- Colored chip backgrounds (e.g., `#1A2332` behind blue) are the type color's
  ~12% tint over `background` — keep that recipe for any new type-colored fill.

## Typography

System font stack only in v1 — zero font downloads, instant native feel:

| Style | Spec | Used for |
|---|---|---|
| `display` | 28/34 · 700 | Dashboard greeting ("Welcome back") |
| `h1` | 22/28 · 700 | Screen titles, project names |
| `h2` | 18/24 · 600 | Section headers ("This month", "Deployments") |
| `body-md` | 15/22 · 400 | Entry titles, descriptions, form hints |
| `label` | 13/18 · 500 | Buttons, chips, tab labels, field labels |
| `caption` | 12/16 · 400 | Timestamps, uptime %, helper text |
| `mono-stat` | 20/26 · 700 · Mono | **Every number that matters** |

**Monospace rule:** stat card values, streak counts, uptime percentages,
latency numbers, and difficulty labels render in the platform monospace face
(iOS `Menlo`, Android `monospace`). Numbers-as-code is half the brand. Don't
use mono for sentences — one word of mono prose reads as a bug.

Sentence case everywhere. No ALL CAPS except optional tiny section eyebrows
(11px, `text-secondary`, +0.06em tracking).

## Layout & Spacing

Spacing scale: `xs 4 · sm 8 · md 16 · lg 24 · xl 32`. Screens use `md` (16)
horizontal padding; cards pad `md`; gaps between list items `sm`+`sm` visual
rhythm (8 gap inside cards, 12 between cards); sections separated by `lg`.

- **Touch targets:** minimum 44×44pt for everything tappable, including chips
  and status dots (wrap small visuals in padded hit-slop areas).
- **Thumb zone:** primary actions live in the bottom third — the center-`＋`
  FAB in the tab bar, submit buttons pinned above the home indicator with
  `lg` bottom inset. Destructive/secondary actions go top-right in headers.
- **Lists** are full-bleed edge-to-edge with `md` side padding on items;
  scrolling content gets `xl` bottom inset so the FAB never covers the last card.
- Sheets (Add Entry, filters, date range) grab a top handle, cap at ~90% height,
  and round their top corners `lg`.

## Elevation & Depth

Flat by philosophy — **hairlines, not shadows**. Cards and sheets separate from
`background` via surface color plus a 1px `border` line. The only depth cues:

- Pressed: background shifts `surface → surface-hover` (or `primary → primary-pressed`).
- Modal scrim: `rgba(4, 8, 18, 0.65)` under sheets/modals.
- No drop shadows anywhere on Android (they render muddy on dark themes); if
  iOS needs one for the FAB, cap it at `shadowOpacity: 0.3, radius: 8,
  yOffset: 2, black`.

## Shapes

| Radius | Applied to |
|---|---|
| `xs 6` | Skeletons, mini bar segments |
| `sm 10` | Buttons, inputs, toasts |
| `md 14` | Cards, stat cards, list items |
| `lg 18` | Sheets (top corners), large modals |
| `full 999` | Chips, tags, FAB, status dots, avatars |

One shape per role — a card is never `lg` on one screen and `sm` on another.

## Components

### Buttons
`button-primary` is the single high-emphasis action per screen ("Log it",
"Sign in"). States: `-pressed` while touched, `-disabled` while submitting.
`button-secondary` for equal-weight alternatives (Cancel, "Check now").
`button-oauth` for Google/GitHub — surface background, provider logo at left,
never recolored to brand-match the provider. Full-width in forms; inline width
elsewhere.

### Inputs
`input-field`: `surface-hover` fill, no visible border until focus — focus adds
a 1px `primary` outline. Labels sit above in `label` style; errors replace
helper text below in `danger` + a `danger` outline. Never validate on keystroke;
validate on blur, re-validate on submit.

### EntryCard (the workhorse)
```
┌──────────────────────────────────────────┐  surface, radius md, 1px border
│ ▚  Two Sum                                  │  ← 36px icon chip tinted
│ ●  Codeforces · medium · 12 min ago         │     type-problem; title body-md;
│ [#dp] [#binary-search]            ↗         │  ← TagChips; ↗ if link exists
└──────────────────────────────────────────┘
```
Icon chip uses the type color; title in `text-primary`; meta line in
`caption`/`text-secondary`. Entire card is pressable → edit screen. Left-edge
3px accent stripe in the type color is optional on dense screens but must be
consistent within a list.

### StatCard
`stat-card` shell + `mono-stat` value + `caption` label. Tappable stats
navigate to a pre-filtered timeline (tap "42 problems" → problems only).
Dashboard arranges 2-per-row grid, `sm` gutters.

### Chips & Filters
`tag-chip` (inactive) vs `tag-chip-active` (emerald) — same geometry, so filter
rows don't jump. FilterBar = horizontally scrollable row of type chips, then
tag chips, then a date-range chip opening a sheet. Active filters compose AND.

### Tab Bar
Background `background`, top hairline `border`. 5 slots: Home · Timeline ·
**＋** · Projects · Me. Center slot is `fab-add` (56px emerald circle, `＋`
in `on-primary`) raised 8pt above the bar. Active tab icon+tint `primary`;
inactive `text-secondary`.

### StatusDot & UptimeRow
`status-dot-*` 10px circle beside the deployment URL. Pulsing opacity animation
while checking (respect OS reduce-motion). Row layout:
`● url · 99.2% · 132 ms · 2h ago` in `caption`; percentage in mono.

### Feedback
Toasts (`toast-success`/`toast-error`) slide from top, auto-dismiss 3s, one at
a time. Deletes are optimistic with an undo toast ("Entry deleted. git revert?
[UNDO]", 5s). Skeletons (`skeleton`) mirror real layouts — never spinners for
lists. Empty states use `empty-state` style: one emoji, one playful line, one
action hint (see Copy Voice).

## Do's and Don'ts

**Do**
- Import every color/size from `theme.js` (mirroring this file 1:1)
- Put numbers in monospace
- Use the type-color buckets exactly as assigned
- Keep one primary button per screen
- Test contrast when inventing any new pairing

**Don't**
- ❌ White text on emerald buttons (use `on-primary`)
- ❌ Hardcoded hex outside `theme.js` — code review rejects it
- ❌ Shadows for elevation on Android
- ❌ Emerald for anything that isn't an action (that's what lime is for)
- ❌ More than one emoji per message; none in error toasts' first sentence
- ❌ Spinners where a skeleton fits; alert() where a toast fits

---

## Screen Blueprints

### Dashboard (Home)
```
 Welcome back, {name}          ← display
 ┌─────────────┬─────────────┐
 │ 42 problems │  3 hackathons│   ← StatCards, mono values, tap→filtered timeline
 ├─────────────┼─────────────┤
 │ 12 skills   │  5 certs     │
 └─────────────┴─────────────┘
 🔥 6-day streak — don't break the chain   ← primary tint when >0
 This month · 14 logged                     ← h2 + caption
 [mini bar chart: entries/month, emerald bars]
 Problems by difficulty  [easy ███ █ medium ██ █ hard]
 Live deployments  ● api.dev… 99.2%
```

### Timeline
```
 [🔍 Search entries…]                 ← sticky search, debounced
 (All)(Problems)(Hackathons)(Skills)(Certs)   ← type chips, scroll-x
 [#react] [#dp] [📅 Aug]              ← tag/date chips → sheet
 ── August ──                          ← sticky month header, caption
 [EntryCard] [EntryCard] …            ← FlashList, pull-to-refresh
 Empty → "No commits yet 🌱 Tap ＋ to log your first win."
```

### Add Entry (center-＋ modal sheet)
```
 What did you do?                       ← h1
 (🐞 Problem)(🏁 Hackathon)(⚡ Skill)(📜 Cert)   ← segmented picker, type colors
 [dynamic fields per type — see HLD §5.2 metadata]
 Tags  [#dp ×] [#greedy ×] [+ add]
 Date  [Aug 22, 2026 ▾]
 [            Log it            ]        ← button-primary, pinned bottom
```

### Project detail
```
 ← Resumate            [shipped]
 Built with React Native + Supabase.    ← body
 Related: [Two Sum] [Solved 50 DP]      ← EntryChips linking entries
 DEPLOYMENTS                            ← eyebrow
 ● resumate.vercel.app  99.2% · 132ms · 2h ago   [Check now]
 [+ Add deployment]
```

### Login
```
 $ devjourney                           ← logo lockup: mono wordmark, emerald $
 _your journey, version-controlled_     ← tagline, text-secondary
 [Email…] [Password…] [    Sign in    ]
 ───────── or continue with ─────────
 [ G  Continue with Google ] [ ⌨ Continue with GitHub ]
 New here? Create account               ← link, primary
```

## UX Flow Rules

1. **Add flow ≤ 30 seconds:** type → required fields only → Log it → toast
   "Logged ✔" → pop back; timeline already shows it (optimistic insert).
2. **Filters compose AND**, reset individually per chip, "Clear all" appears
   when ≥2 active. Filters persist per-session only.
3. **Pull-to-refresh** on Dashboard/Timeline/Projects; never on detail screens.
4. **Deletes** confirm once (system alert), remove optimistically, offer UNDO
   toast 5s, then finalize.
5. **Navigation taps:** card → edit; stat → filtered timeline; tag chip →
   timeline filtered by tag; deployment row → long-press copies URL (toast
   "Copied to clipboard").
6. **Haptics:** light impact on log-success and streak increment only.
7. **Keyboard:** forms auto-scroll to focused field; submit button disables
   while pending; Enter submits on single-field forms.

## Copy Voice & Microcopy Library

Playful developer humor — git/terminal jokes welcome, but **sentence case,
max one emoji per message, never joke about data loss**. Templates use
`{placeholders}`.

| Situation | Copy |
|---|---|
| Timeline empty | "No commits yet 🌱 Tap ＋ to log your first win." |
| Search no results | "404: “{query}” not found. Try fewer words?" |
| Streak (n≥2) | "🔥 {n}-day streak — don't break the chain" |
| Streak (0) | "Day 0. Every legend starts somewhere." |
| Projects empty | "Nothing shipped yet. Your future self is waiting 🚀" |
| Deployments empty | "Add a URL and we'll keep watch while you sleep." |
| Log success toast | "Logged. Future-you says thanks." |
| Delete undo toast | "Deleted. git revert? [UNDO]" |
| Generic error | "Something broke. Not your fault (probably). [Retry]" |
| Offline | "ERR_INTERNET_DISCONNECTED — check your connection." |
| Auth error | "That didn't work. Check your email/password and retry." |
| OAuth cancelled | *(silent — return to login, no toast)* |
| Sign out confirm | "Sign out? Your logs stay safe on the server." |
| Copied URL | "Copied to clipboard ⌘" |

Button labels: **Log it** (entries) · **Sign in / Create account** ·
**Save changes** · **Check now** · **Ship it** (project create). Never
"Submit"/"OK" when a verb exists.

## Accessibility & QA Checklist

- [ ] Every text/background pair meets WCAG AA (lint gate: `npx @google/design.md lint DESIGN.md`)
- [ ] All touch targets ≥44×44pt
- [ ] Status conveyed by more than color alone (dot + word "up/down")
- [ ] Animations respect OS reduce-motion (pulse, toast slide)
- [ ] Dynamic type: layouts survive largest iOS accessibility font size
- [ ] Dark theme only — verify no white flash on cold launch (splash matches `background`)
