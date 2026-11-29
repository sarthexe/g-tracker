# G-Tracker

A local-first study ledger for a single objective: **65+ raw marks in GATE CSE 2027** (primary exam date **Feb 6, 2027**).

Formerly named *75-Day War Room* / *GATE CSE 2027 War Room*. The `localStorage` key deliberately stayed `gate2027_warroom_v2`, so existing progress carries over unchanged.

No accounts, no backend. Every checkbox, PYQ count, mastery slider, mistake and mock result is written to `localStorage` the moment you tap it, so the app keeps working through a metro commute with no signal.

## What it tracks

| View | Purpose |
|------|---------|
| **Today** | IST-accurate day view with the exact 3 time blocks, core topic, GA drill, PYQ counter (+1 / +5 / accuracy tag), backlog guardrail |
| **December Sprint** | Week-by-week map of all 33 seeded days (Nov 29 → Dec 31) with done / partial / backlog status, subject filters and weekly PYQ totals |
| **Marks Blueprint** | The eight-section 62–75 mark target distribution, per-subject mastery sliders, live projected score, and the explicit do-not-study guardrail |
| **Mistakes & Mocks** | Fast mistake notebook (subject, source, MCQ/NAT/MSQ, failure reason, takeaway, revision flag) plus a mock tracker with a 60–70 target-band chart |
| **Phase 2 Plan** | Jan 1 → Feb 5 mock-sprint milestones: subject-test block, alternate-day FLTs, final lock-in, exam window and score band |

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS with a CSS-variable token layer (dark default + instant light mode)
- `lucide-react` icons (single 1.75 stroke set), `recharts` mock-score chart
- PWA (`manifest.json` + service worker) for offline use

## Design system

Warm-paper editorial ledger, not a dashboard. Content sits directly on the canvas; hierarchy comes from typography, spacing and 1px rules rather than cards.

- **Paper (default):** canvas `#F5F3EE`, subtle surface `#EBE7DF`, ink `#181715`, secondary `#5C5852`, muted `#8E8980`, rules `#DBD6CC`, accent `#C84B28`.
- **Ink (night):** canvas `#161513`, surface `#201E1B`, ink `#EDE9E0`, secondary `#9E988E`, muted `#6E6960`, rules `#2C2925`, accent `#DF6A49`.
- **Type:** Newsreader for page titles and the date, IBM Plex Sans for prose, IBM Plex Mono (tabular) for every count, date and metric.
- **Accent is rationed** to the active tab underline, today's progress rule, the primary action, and critical warnings.
- **Completion** is a solid ink checkbox with a strike-through, never a green badge. Target hits read `DONE` in mono.
- **Measure:** a single 680px column on desktop, 20px margins on mobile, 2–4px radii, 140ms transitions.

Theme choice persists in `gate2027_theme` and is applied by an inline script before first paint.

## Sync (optional)

Local-first: `localStorage` is the working copy, cloud sync is an optional layer. Signed out, nothing leaves the device.

1. In Supabase, run [`supabase/schema.sql`](supabase/schema.sql) — one JSONB row per user with row-level security.
2. Copy the Project URL and publishable/anon key, then set them for the build:
   - Vercel → Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`), then redeploy.
   - Local: copy `.env.example` to `.env` and restart `npm run dev`.
3. Open **Data → Sync**, create the account on the laptop, then sign in with the same account on the phone.

Behaviour:

- Every change pushes **~850ms** after you stop tapping, and flushes immediately when the tab is hidden or closed.
- Pulls on sign-in, tab focus, and every 40s. Last write wins.
- Reset, imports, mistakes, mocks, mastery and PYQ counts all sync — anything in the state document.
- The theme stays per-device on purpose.
- Rows written by the previous (v1) app are ignored; your local state seeds the cloud instead.

## Run locally

```bash
npm install
npm run dev
```

## Build & verify

```bash
npm run build      # tsc --noEmit && vite build
npm run preview
```

Deploying to Vercel needs no configuration beyond the defaults: **framework Vite**, **build `npm run build`**, **output `dist`**.

## Data model & storage

- Single versioned key: **`gate2027_warroom_v2`** (`schemaVersion: 2`).
- Old keys from the previous app (`warroom:*`) are never read. If any are present, Settings reports how many exist so you can clear them deliberately.
- Corrupt or partial payloads are normalised on read instead of crashing the UI.
- **Backup & Settings** (sidebar / header cog) provides:
  - **Export JSON** — dated snapshot of all progress.
  - **Import JSON** — validated, then applied live across every view.
  - **Reset progress** — two-step confirmation; restores the seed plan with zero progress.

## Source layout

```text
src/
├── data/
│   ├── gateSchedule.ts     # 33 day plans, week metadata, block templates, exam anchors
│   ├── gateSyllabus.ts     # marks blueprint, dropped syllabus, Phase 2 milestones
│   └── storage.ts          # namespaced key, normalisation, backup/restore
├── hooks/
│   ├── useGateStore.ts     # typed state + actions (blocks, PYQs, mastery, mistakes, mocks)
│   └── usePersistedState.ts
├── components/
│   ├── today/ calendar/ syllabus/ mistakes/ plan/ layout/
│   └── AlertBanner.tsx
├── types/index.ts
└── utils/                  # IST date math + derived selectors
```

## Keyboard shortcuts

- `1`–`5` — switch views (ignored while typing in a field)
- `Esc` — close the settings modal

## Notes

- All dates are resolved in **IST (UTC+05:30)**, regardless of device timezone.
- The GOAPS scrutiny reminder is dismissible and only renders through **Nov 30, 2026**.
- Backlog rule: if more than one previous day has unchecked blocks, Today surfaces the banner instructing you to skip lectures and go straight to solved GateOverflow PYQs.
