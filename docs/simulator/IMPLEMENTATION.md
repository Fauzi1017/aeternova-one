# Implementation Plan

## Phase 0 — bootstrap

```bash
npx create-next-app@latest apps/web --ts --tailwind --eslint --app
npm install @xyflow/react zustand zod recharts
npm install @supabase/ssr @supabase/supabase-js
npm install -D vitest @playwright/test
```

Recommended monorepo:
```bash
pnpm init
```

## Phase 1 — editor

Build:
- App shell.
- Canvas.
- Component library.
- Drag/drop.
- Node selection.
- Inspector.
- Save local guest document.

Definition of done:
A user can construct a valid basic solar system and reopen it after refresh.

## Phase 2 — simulation

Build the pure engine first.

Tests before UI integration:
- appliance load.
- solar curve.
- inverter cap.
- battery charge/discharge.
- grid balance.
- warnings.

Then connect engine to UI.

## Phase 3 — visual analytics

Build:
- live power strip.
- 24-hour chart.
- energy totals.
- SOC chart.
- warning center.

## Phase 4 — auth and cloud persistence

Implement:
- Supabase auth.
- project CRUD.
- guest-to-user migration.
- project list.
- version snapshots.

## Phase 5 — sharing

Implement:
- create share token.
- public read-only page.
- duplicate project.
- optional expiry.

## Phase 6 — export

Generate:
- system summary.
- component list.
- energy chart.
- estimated costs.
- assumptions.
- disclaimer.

PDF export can be server-generated later; MVP can support print-friendly HTML.

## Phase 7 — auto-design

Input wizard:
1. Household size.
2. Appliance list.
3. Monthly kWh optional.
4. Desired coverage.
5. Backup requirement.

Output:
- recommended PV.
- inverter.
- battery.
- expected energy coverage.

## Keyboard shortcuts

```text
V       select
Space   pan
Delete  delete
Cmd/Ctrl + Z    undo
Cmd/Ctrl + Shift + Z    redo
Cmd/Ctrl + S    save
F       fit view
R       run/pause simulation
```

## Suggested project commands

```bash
pnpm dev
pnpm test
pnpm test:e2e
pnpm build
```

## Environment

```env
NEXT_PUBLIC_APP_URL=https://sim.aeternova.com
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## Deployment checklist

- Add `sim.aeternova.com` to Vercel.
- Configure DNS.
- Configure Supabase redirect URLs.
- Configure auth providers.
- Set environment variables.
- Enable RLS.
- Run migrations.
- Test guest flow.
- Test auth migration.
- Test public share.
- Verify mobile layout.
