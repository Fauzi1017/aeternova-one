# Aeternova Solar Simulator

A browser-first solar and household electrical simulation platform for `sim.aeternova.com`.

## Product principle

> Try instantly → Design freely → Save & Share when ready

Users can build a solar-energy system without an account. Guest projects live in browser storage. Authentication is required only for persistent projects, sharing, and reports.

## MVP stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS + shadcn/ui
- React Flow for the node/canvas editor
- Zustand for editor state
- Zod for validation
- Supabase Auth + PostgreSQL for persistence
- Recharts for charts
- Vitest + Playwright
- Vercel for deployment

## Domain

`sim.aeternova.com`

## Core modules

1. Canvas/editor
2. Component library
3. Component inspector
4. Wiring validation
5. Simulation engine
6. Timeline/load scheduling
7. Energy dashboard
8. Cost & savings analysis
9. Guest persistence
10. Authentication
11. Save/share
12. Project/report export

See:
- `PRD.md`
- `ARCHITECTURE.md`
- `SIMULATION_ENGINE.md`
- `DESIGN_SYSTEM.md`
- `COMPONENT_LIBRARY.md`
- `DATA_MODEL.md`
- `ROADMAP.md`
- `IMPLEMENTATION.md`
