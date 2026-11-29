# GATE CSE 2027 War Room

A local-first execution tracker for a single objective: **65+ raw marks in GATE CSE 2027** (primary exam date **Feb 6, 2027**).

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
- Tailwind CSS (dark-first: `#09090b` canvas, `#18181b` cards, `zinc-800` borders)
- `lucide-react` icons, `recharts` mock-score chart
- PWA (`manifest.json` + service worker) for offline use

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
