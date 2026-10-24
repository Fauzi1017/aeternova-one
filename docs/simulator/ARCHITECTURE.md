# Architecture

## 1. High-level

Browser
→ Next.js App Router
→ Simulator UI
→ Zustand editor store
→ Simulation engine
→ Persistence adapter

Cloud path:
Next.js
→ Supabase Auth
→ PostgreSQL
→ Storage

## 2. Recommended repository

```text
aeternova-solar-simulator/
├── apps/
│   └── web/
├── packages/
│   ├── simulation-engine/
│   ├── component-catalog/
│   ├── schema/
│   └── ui/
├── supabase/
│   ├── migrations/
│   └── seed/
├── docs/
└── tests/
```

## 3. Next.js routes

```text
/
 /simulator
 /simulator/[projectId]
 /share/[token]
 /examples
 /docs
 /auth/callback
 /account/projects
```

## 4. Feature modules

```text
src/
├── app/
├── components/
│   ├── canvas/
│   ├── inspector/
│   ├── library/
│   ├── simulation/
│   └── auth/
├── features/
│   ├── project/
│   ├── simulation/
│   ├── sharing/
│   └── auto-design/
├── lib/
│   ├── persistence/
│   ├── auth/
│   └── calculations/
└── stores/
```

## 5. State strategy

Zustand owns interactive editor state.

Persist:
- nodes
- edges
- project metadata
- simulation settings

Do not persist derived values as source of truth:
- hourly generation
- SOC series
- warnings
- costs

These are recalculated from project state.

## 6. Canvas

React Flow is recommended for MVP because it provides:
- node/edge model
- ports/handles
- pan/zoom
- selection
- keyboard interactions

Wrap it behind an internal CanvasAdapter so it can be replaced later.

## 7. Simulation engine

Pure TypeScript package with no React/browser dependencies.

Input:
`SimulationScenario`

Output:
`SimulationResult`

The same engine must run in:
- browser
- server
- automated tests

## 8. Simulation loop

Default resolution:
- 15-minute intervals for MVP.
- 96 steps/day.

For each timestep:
1. Calculate solar generation.
2. Calculate scheduled loads.
3. Apply inverter limits.
4. Serve load from solar.
5. Charge battery with surplus.
6. Discharge battery for deficit.
7. Import/export grid.
8. Record SOC and flows.
9. Generate warnings.

## 9. Persistence

Guest:
- IndexedDB preferred.
- localStorage fallback for small metadata.

Cloud:
- Supabase PostgreSQL.

Save migration:
1. User clicks Save.
2. Auth modal.
3. Authenticate.
4. Upload guest JSON.
5. Return project ID.
6. Replace guest project reference.

## 10. Security

- Supabase Row Level Security.
- Users can CRUD only their own projects.
- Share tokens expose only explicitly shared projects.
- Never trust client-side project ownership.
- Validate all project JSON with Zod.
- Rate-limit public share endpoints.

## 11. Performance

- Keep simulation engine pure.
- Debounce simulation after inspector changes.
- Use Web Worker if calculations become expensive.
- Virtualize large component catalogs.
- Lazy-load charts.
- Do not rerender entire canvas on every simulation tick.

## 12. Deployment

Recommended:
- Vercel for Next.js.
- Supabase for auth/database.
- Cloudflare DNS.

DNS:
`sim.aeternova.com → Vercel`

Environment:
```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=https://sim.aeternova.com
```

Never expose service role key to browser.
