# Aeternova Solar Simulator — Development Blueprint

> Production-oriented blueprint for building `sim.aeternova.com`.
>
> Product principle: **Try instantly → Design freely → Save & Share when ready**

---

## 1. Product Definition

### Product

Aeternova Solar Simulator is a browser-based visual solar-energy planning and simulation platform inspired by the usability of Tinkercad.

Users can create a virtual household energy system by dragging solar, battery, inverter, grid, electrical, and household-load components onto a canvas.

Every relevant component is configurable.

The simulator recalculates energy flow in real time.

### Primary promise

A user should be able to answer:

- How much electricity does my house use?
- How much solar capacity do I need?
- Is my inverter large enough?
- How long can my battery provide backup?
- How much solar energy can I use?
- How much grid electricity remains?
- How much could I potentially save?

### Domain

`https://sim.aeternova.com`

### Authentication model

| Action | Guest | Authenticated |
|---|---:|---:|
| Open simulator | ✅ | ✅ |
| Build system | ✅ | ✅ |
| Configure components | ✅ | ✅ |
| Run simulation | ✅ | ✅ |
| Local autosave | ✅ | ✅ |
| Save permanently | ❌ | ✅ |
| Share | ❌ | ✅ |
| Export report | Optional | ✅ |
| Project history | ❌ | ✅ |

---

# 2. MVP Scope

## Must Have

### Canvas

- Infinite canvas
- Pan
- Zoom
- Grid
- Snap-to-grid
- Drag/drop
- Select
- Multi-select
- Duplicate
- Delete
- Undo/redo
- Fit-to-screen

### Component library

- Solar panel
- Hybrid inverter
- Battery
- PLN/grid
- AC
- Refrigerator
- TV
- Lamp
- Fan
- Water pump
- Washing machine
- Rice cooker
- Iron
- Water heater
- Computer
- Router
- Microwave
- Electric stove
- Custom appliance

### Configuration

Every appliance:

- Name
- Running watts
- Standby watts
- Quantity
- Duty cycle
- Start time
- End time
- Days of week

Solar:

- Rated watts
- Quantity
- Efficiency
- Shading
- Temperature coefficient
- Tilt
- Azimuth

Battery:

- Capacity
- Initial SOC
- Minimum SOC
- Maximum charge power
- Maximum discharge power
- Charge efficiency
- Discharge efficiency

Inverter:

- Rated AC power
- Maximum PV input
- Efficiency
- Charge limit
- Discharge limit

Grid:

- Tariff
- Export enabled
- Export rate

### Simulation

- 15-minute timestep
- 24-hour simulation
- Solar production curve
- Load curve
- Battery SOC
- Grid import
- Grid export
- Peak load
- Peak solar
- Energy totals
- Estimated cost
- Estimated savings
- Warnings

### Persistence

- Guest IndexedDB
- Authentication
- Cloud project save
- Guest → account migration

### Sharing

- Public read-only URL
- Copy link
- Disable share
- Duplicate shared project

---

# 3. Recommended Technology

## Frontend

```text
Next.js 16
React 19
TypeScript
Tailwind CSS
shadcn/ui
```

## Canvas

```text
@xyflow/react
```

React Flow should only be used through an internal canvas abstraction.

## State

```text
Zustand
```

## Validation

```text
Zod
```

## Charts

```text
Recharts
```

## Backend

```text
Supabase
├── Auth
└── PostgreSQL
```

## Testing

```text
Vitest
Playwright
```

## Hosting

```text
Vercel
Cloudflare DNS
```

---

# 4. Repository Architecture

Recommended monorepo:

```text
aeternova-solar-simulator/
│
├── apps/
│   └── web/
│       ├── app/
│       ├── components/
│       ├── features/
│       ├── stores/
│       ├── lib/
│       └── public/
│
├── packages/
│   ├── simulation-engine/
│   ├── component-catalog/
│   ├── schema/
│   └── ui/
│
├── supabase/
│   ├── migrations/
│   └── seed/
│
├── tests/
│   ├── unit/
│   └── e2e/
│
├── docs/
│
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

---

# 5. Application Routes

```text
/
```

Marketing/entry page.

```text
/simulator
```

New guest simulator.

```text
/simulator/[projectId]
```

Authenticated project.

```text
/share/[token]
```

Public read-only project.

```text
/examples
```

Example systems.

```text
/account/projects
```

Saved project dashboard.

```text
/auth/callback
```

Supabase authentication callback.

---

# 6. Application Shell

Desktop:

```text
┌────────────────────────────────────────────────────────────────────┐
│ Logo │ Project Name │ Undo Redo │ Save │ Share │ ▶ Simulate       │
├───────────────┬──────────────────────────────────┬─────────────────┤
│               │                                  │                 │
│ Component     │                                  │ Inspector       │
│ Library       │              Canvas              │                 │
│               │                                  │                 │
│ Solar         │                                  │ Component       │
│ Battery       │                                  │ properties      │
│ Inverter      │                                  │                 │
│ Grid          │                                  │                 │
│ Appliances    │                                  │                 │
│               │                                  │                 │
├───────────────┴──────────────────────────────────┴─────────────────┤
│ Timeline / Simulation / Solar / Load / Battery / Grid              │
└────────────────────────────────────────────────────────────────────┘
```

Desktop dimensions:

```text
Topbar: 64px
Left panel: 280px
Right panel: 320px
Bottom panel: 240–300px
```

Mobile:

- canvas first
- library as drawer
- inspector as bottom sheet
- simulation panel collapsible

---

# 7. Component System

Every component must implement the same conceptual interface.

```ts
type ComponentDefinition = {
  type: string
  category: ComponentCategory
  label: string
  icon: string
  description: string
  ports: PortDefinition[]
  defaults: Record<string, unknown>
  validate: (data: unknown) => ValidationResult
}
```

## Port

```ts
type PortDefinition = {
  id: string
  type: "dc" | "ac" | "grid" | "battery" | "pv"
  direction: "input" | "output" | "bidirectional"
}
```

---

# 8. Component Catalog

## Solar Panel

```text
type: solar_panel
category: generation
```

Defaults:

```text
ratedPowerW: 550
quantity: 1
efficiency: 21.5
temperatureCoefficient: -0.0035
shadingFactor: 1
tiltDeg: 15
azimuthDeg: 180
```

Port:

```text
pv_out
```

---

## Hybrid Inverter

```text
type: hybrid_inverter
category: conversion
```

Defaults:

```text
ratedAcKw: 5
maxPvKwp: 6.5
efficiency: 0.97
maxChargeKw: 5
maxDischargeKw: 5
```

Ports:

```text
pv_in
battery
ac_out
grid
```

---

## Battery

```text
type: battery
category: storage
```

Defaults:

```text
capacityKwh: 10
initialSoc: 0.8
minSoc: 0.2
maxChargeKw: 5
maxDischargeKw: 5
chargeEfficiency: 0.95
dischargeEfficiency: 0.95
```

Port:

```text
dc
```

---

## Grid

```text
type: grid
category: grid
```

Defaults:

```text
voltageV: 230
tariffPerKwh: 1444
exportEnabled: false
exportRatePerKwh: 0
```

Port:

```text
ac
```

---

# 9. Appliance Architecture

Use a single generic appliance type with presets.

```ts
type ApplianceData = {
  name: string
  runningWatts: number
  standbyWatts: number
  quantity: number
  dutyCycle: number
  schedule: {
    start: string
    end: string
    days: number[]
  }
}
```

Presets:

```text
Lamp             10 W
LED TV          100 W
Fan              45 W
Refrigerator    120 W
AC 1 PK         750 W
AC 1.5 PK      1100 W
Water Pump      250 W
Rice Cooker     300 W
Washing Machine 400 W
Iron             350 W
Water Heater   1200 W
Computer        300 W
Router            15 W
Microwave       900 W
Electric Stove 1000 W
```

These values are example defaults only.

---

# 10. Connection Rules

Valid:

```text
solar_panel → inverter.pv_in

battery → inverter.battery

inverter.ac_out → appliance

inverter.grid → grid

grid → inverter.grid
```

Invalid:

```text
solar_panel → appliance
battery → appliance
solar_panel → grid
appliance → solar_panel
```

Validator:

```ts
type ConnectionError = {
  code: string
  source: string
  target: string
  message: string
}
```

Example:

```text
INVALID_CONNECTION

"A DC solar output cannot connect directly to an AC appliance."
```

---

# 11. Project Document

Use versioned JSON.

```ts
type ProjectDocument = {
  schemaVersion: 1

  metadata: {
    name: string
    description?: string
    currency: "IDR"
    createdAt: string
    updatedAt: string
  }

  settings: {
    timezone: string
    simulationDate: string
    timeStepMinutes: 15
    tariffPerKwh: number
  }

  nodes: ProjectNode[]

  edges: ProjectEdge[]
}
```

Never store simulation output as authoritative project state.

Derived values must be recalculated.

---

# 12. State Architecture

Zustand stores:

```text
projectStore
canvasStore
selectionStore
simulationStore
uiStore
authStore
```

## projectStore

```text
project
nodes
edges
metadata
dirty
```

## canvasStore

```text
zoom
viewport
grid
snap
```

## simulationStore

```text
running
currentTime
result
settings
```

---

# 13. Simulation Engine

The simulation engine must be a standalone TypeScript package.

```text
packages/simulation-engine/
├── src/
│   ├── index.ts
│   ├── types.ts
│   ├── solar.ts
│   ├── loads.ts
│   ├── battery.ts
│   ├── inverter.ts
│   ├── grid.ts
│   ├── dispatch.ts
│   ├── warnings.ts
│   └── simulator.ts
└── tests/
```

No React dependencies.

No browser dependencies.

It must run identically in:

```text
Browser
Server
Unit tests
Web Worker
```

---

# 14. Simulation Pipeline

For every 15-minute timestep:

```text
1. Determine solar irradiance
2. Calculate PV output
3. Calculate active appliance loads
4. Apply inverter constraints
5. Solar serves loads
6. Surplus charges battery
7. Remaining surplus exports
8. Battery serves remaining load deficit
9. Remaining deficit imports from grid
10. Update battery SOC
11. Record values
12. Generate warnings
```

---

# 15. Load Calculation

For each appliance:

```text
running_kW =
runningWatts / 1000
× quantity
× dutyCycle
```

If inactive:

```text
standby_kW =
standbyWatts / 1000
× quantity
```

Daily energy:

```text
energy_kWh =
power_kW × duration_hours
```

---

# 16. Solar Calculation

MVP:

```text
solarPower =
nominalPower
× irradianceFactor
× temperatureFactor
× shadingFactor
```

Nominal:

```text
panelPowerKW =
ratedPowerW × quantity / 1000
```

Temperature:

```text
temperatureFactor =
1 + coefficient × (cellTemperature - referenceTemperature)
```

Clamp factors between sensible physical bounds.

MVP can use a normalized clear-day curve.

Later replace with location/date/weather data.

---

# 17. Inverter Calculation

```text
AC output <= ratedAcKw
PV input <= maxPvKwp
```

Conversion:

```text
AC = DC × efficiency
```

If load exceeds inverter capacity:

```text
warning:
INVERTER_OVERLOAD
```

Do not silently hide the excess.

---

# 18. Battery Calculation

Battery energy:

```text
energyKWh = capacityKWh × SOC
```

Charge:

```text
newEnergy =
currentEnergy
+ chargeInputKWh × chargeEfficiency
```

Discharge:

```text
newEnergy =
currentEnergy
- dischargeOutputKWh / dischargeEfficiency
```

Clamp:

```text
minimumEnergy =
capacity × minSOC

maximumEnergy =
capacity × maxSOC
```

Record SOC every timestep.

---

# 19. Dispatch Strategy

Default:

```text
Solar
  ↓
Loads
  ↓
Battery
  ↓
Grid
```

Detailed:

```text
solar → load

solar surplus → battery

battery full + surplus → grid export

solar deficit → battery

battery unavailable/empty → grid import
```

Dispatch strategy should become configurable in a later version.

---

# 20. Simulation Result

```ts
type SimulationResult = {
  steps: SimulationStep[]

  totals: {
    solarKwh: number
    loadKwh: number
    gridImportKwh: number
    gridExportKwh: number
    batteryChargeKwh: number
    batteryDischargeKwh: number
  }

  peaks: {
    loadKw: number
    solarKw: number
  }

  costs: {
    baselineCost: number
    solarCost: number
    estimatedSavings: number
  }

  warnings: SimulationWarning[]
}
```

---

# 21. Dashboard

Always show:

```text
Solar
Load
Battery
Grid
```

Example:

```text
Solar       2.84 kW
Load        1.92 kW
Battery    +0.72 kW
Grid        0.00 kW
```

System status:

```text
✓ Healthy
⚠ Attention
✕ Critical
```

---

# 22. Charts

MVP charts:

## Power Flow

Series:

```text
Solar
Load
Battery
Grid
```

24-hour x-axis.

## Battery SOC

```text
0–100%
```

## Energy Summary

```text
Solar generated
House consumption
Grid import
Grid export
Battery charge
Battery discharge
```

---

# 23. Cost Model

Tariff:

```text
Rp 1,444 / kWh
```

Grid cost:

```text
gridImportKwh × tariff
```

Export credit:

```text
gridExportKwh × exportRate
```

Net:

```text
gridCost - exportCredit
```

Baseline:

```text
totalLoadKwh × tariff
```

Estimated savings:

```text
baselineCost - solarCost
```

Label all financial numbers:

> Estimated

---

# 24. Guest Persistence

Guest projects must not require authentication.

Preferred:

```text
IndexedDB
```

Store:

```text
aeternova:guest-project
```

Autosave after changes with debounce.

Recommended debounce:

```text
500–1000 ms
```

When browser refreshes:

```text
restore guest project
```

When clicking Save:

```text
Auth
↓
Upload guest document
↓
Create cloud project
↓
Clear guest project
↓
Open saved project
```

---

# 25. Authentication

Recommended:

```text
Supabase Auth
```

MVP providers:

```text
Google
Email
```

Auth should appear only when needed.

Never interrupt first-time simulation.

Modal copy:

> Save your solar design
>
> Create a free account to save this project and access it anywhere.

---

# 26. Database

## projects

```sql
create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  name text not null,
  description text,
  document jsonb not null,
  is_shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

## project_versions

```sql
create table project_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  document jsonb not null,
  created_at timestamptz not null default now()
);
```

## shared_projects

```sql
create table shared_projects (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  token text unique not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
```

---

# 27. Row-Level Security

Enable RLS.

Users may:

```text
SELECT own projects
INSERT own projects
UPDATE own projects
DELETE own projects
```

Ownership must always be checked server-side/database-side.

Never trust:

```text
userId from browser
```

for authorization.

---

# 28. Sharing

Flow:

```text
Owner
 ↓
Share
 ↓
Generate random token
 ↓
Save shared_projects
 ↓
Copy URL
```

URL:

```text
https://sim.aeternova.com/share/<token>
```

Shared project:

```text
READ ONLY
```

CTA:

```text
Duplicate & Edit
```

This requires authentication.

---

# 29. Share Security

Do not expose:

```text
user ID
email
sequential database ID
```

Use high-entropy tokens.

Allow:

```text
enable
disable
expiry
```

Future:

```text
password protected share
```

---

# 30. Auto-Design

Add after the core simulator is stable.

Wizard:

```text
1. Household size
2. Monthly consumption
3. Appliances
4. Desired solar coverage
5. Backup requirement
6. Roof capacity
```

Output:

```text
Recommended PV
Recommended inverter
Recommended battery
Estimated production
Estimated grid dependency
Estimated savings
```

Important:

Auto-design is a recommendation engine, not certified engineering.

---

# 31. UI Design Language

## Direction

Aeternova should feel:

```text
Clean
Modern
Technical
Optimistic
Premium
Approachable
```

Avoid:

```text
Old electrical CAD
Dense engineering dashboards
Excessive gradients
Overly futuristic neon UI
```

## Typography

Primary:

```text
Inter
```

Marketing/display:

```text
Plus Jakarta Sans
```

## Semantic colors

```css
--background: #F7F9F7;
--surface: #FFFFFF;
--surface-muted: #EEF2EF;
--text: #17201B;
--text-muted: #66736B;
--border: #DCE4DE;

--brand: #7FAE4A;
--brand-strong: #5F8F32;
--brand-soft: #EAF3DF;

--solar: #F2B84B;
--solar-soft: #FFF4D8;

--battery: #5B8DEF;
--battery-soft: #E8EEFF;

--grid: #8B7FC4;
--grid-soft: #EEEAF9;

--success: #3C9A68;
--warning: #D99122;
--danger: #D9534F;
```

Map these semantic tokens to the official Aeternova brand kit if it changes.

---

# 32. Canvas UX

Background:

```text
subtle dot grid
```

Nodes:

```text
12px radius
white surface
category icon
component name
power summary
status
```

Selected:

```text
brand outline
```

Connections:

```text
direction indicator
animated flow when simulation is running
```

Animation:

```text
150–220ms
```

Respect:

```text
prefers-reduced-motion
```

---

# 33. Inspector UX

Numeric controls must include units.

Examples:

```text
550 W
5.0 kW
10 kWh
97 %
```

Never show ambiguous:

```text
Power [     ]
```

Prefer:

```text
Power       [ 550 ] W
```

Advanced options should be collapsed by default.

---

# 34. Warning UX

Warnings must explain:

```text
What happened
Why it matters
How to fix it
```

Example:

> ⚠ Inverter overloaded
>
> Your appliances require 5.8 kW while the inverter is rated for 5.0 kW.
>
> Try reducing simultaneous loads or increasing inverter capacity.

---

# 35. Landing Page

Hero:

> **Design Your Solar System**

Supporting copy:

> Build a virtual solar setup, test your household loads, and see how much energy you can generate — no login required.

CTA:

```text
Start Simulating
```

Secondary:

```text
Explore Example
```

Sections:

```text
Build visually
↓
Simulate energy
↓
Optimize your system
↓
Save & share
```

---

# 36. Example Project

Default example:

```text
6 × 550W Solar Panels
5 kW Hybrid Inverter
10 kWh Battery

1 × AC
1 × Refrigerator
1 × TV
1 × Water Pump
House Lights
PLN Grid
```

The example should be immediately understandable.

---

# 37. Keyboard Shortcuts

```text
V
Select

Space
Pan

Delete
Delete selected

Cmd/Ctrl + Z
Undo

Cmd/Ctrl + Shift + Z
Redo

Cmd/Ctrl + S
Save

F
Fit view

R
Run/pause
```

---

# 38. API Boundaries

Keep server APIs minimal.

Recommended:

```text
POST /api/projects
GET  /api/projects
GET  /api/projects/:id
PATCH /api/projects/:id
DELETE /api/projects/:id

POST /api/projects/:id/share
DELETE /api/projects/:id/share

GET /api/share/:token
POST /api/share/:token/duplicate
```

Simulation itself should run client-side for MVP.

Move expensive calculations to a Worker later.

---

# 39. Performance Strategy

Do not run the entire simulation on every keystroke without debounce.

Recommended:

```text
Inspector change
↓
Debounce
↓
Simulation engine
↓
Result
↓
Charts
```

If calculation becomes expensive:

```text
UI
 ↓
Web Worker
 ↓
Simulation Engine
 ↓
Result
```

Do not couple the engine to React.

---

# 40. Testing Strategy

## Unit tests

Test:

```text
load calculation
solar calculation
inverter limits
battery charging
battery discharging
SOC boundaries
grid import
grid export
cost
savings
warnings
connection validation
```

## Golden scenario

Scenario:

```text
6 × 550W panels
5kW inverter
10kWh battery
900W AC
120W refrigerator
100W TV
250W pump
```

Expected behavior:

```text
solar generation > 0 during daylight
battery charges when solar surplus exists
battery discharges when load exceeds solar
grid supplies remaining deficit
SOC never exceeds 100%
SOC never goes below minimum
```

Do not hardcode exact weather-dependent values into product tests unless the irradiance input is fixed.

---

# 41. E2E Tests

Playwright flow:

```text
Open /simulator

Add solar panel
Set quantity = 6

Add inverter
Set = 5kW

Add battery
Set = 10kWh

Add AC
Set = 900W

Add refrigerator
Set = 120W

Connect components

Run simulation

Verify:
- chart exists
- solar value exists
- load value exists
- battery SOC exists
- warning system works

Click Save

Verify:
- authentication prompt appears
```

---

# 42. Error Handling

Handle:

```text
invalid component data
invalid connection
simulation failure
browser storage failure
auth failure
save failure
share failure
network failure
```

Never lose project state silently.

When cloud save fails:

```text
Your design is still safe on this device.
Retry save.
```

---

# 43. Analytics

Track product behavior without collecting unnecessary personal data.

Events:

```text
simulator_started
component_added
component_configured
wire_created
simulation_run
project_saved
project_shared
export_requested
auth_completed
```

Useful properties:

```text
component_type
simulation_duration
number_of_nodes
number_of_edges
```

---

# 44. Environment Variables

```env
NEXT_PUBLIC_APP_URL=https://sim.aeternova.com

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=
```

Never expose:

```text
SUPABASE_SERVICE_ROLE_KEY
```

to browser code.

---

# 45. Deployment

## Vercel

Create project:

```text
aeternova-solar-simulator
```

Root:

```text
apps/web
```

or configure monorepo build accordingly.

Domain:

```text
sim.aeternova.com
```

## DNS

Point subdomain to Vercel.

## Supabase

Configure:

```text
Site URL
Redirect URLs
OAuth provider
RLS
Database migrations
```

Production redirect:

```text
https://sim.aeternova.com/auth/callback
```

---

# 46. Development Sequence

Do not build everything at once.

## Sprint 1 — Foundation

Build:

```text
Next.js
Tailwind
shadcn
routing
app shell
theme
Zustand
Zod
```

Definition of done:

```text
Application boots
Routes work
Design system tokens work
```

---

## Sprint 2 — Canvas

Build:

```text
React Flow
canvas
grid
zoom
pan
node rendering
selection
delete
duplicate
undo/redo
```

Definition of done:

User can place and manipulate nodes.

---

## Sprint 3 — Component Library

Build:

```text
library sidebar
search
categories
drag/drop
component presets
```

Definition of done:

All MVP components can be added.

---

## Sprint 4 — Inspector

Build:

```text
generic inspector
solar inspector
battery inspector
inverter inspector
appliance inspector
grid inspector
```

Definition of done:

Changing properties updates project state.

---

## Sprint 5 — Connections

Build:

```text
ports
connection rules
validation
visual error states
```

Definition of done:

Only valid system connections can be created.

---

## Sprint 6 — Simulation Engine

Build engine outside React.

Order:

```text
load
solar
inverter
battery
grid
dispatch
warnings
aggregation
```

Definition of done:

All golden tests pass.

---

## Sprint 7 — Simulation UI

Build:

```text
Run button
timeline
current time
live power strip
charts
SOC
energy totals
warnings
```

Definition of done:

User sees a complete 24-hour simulation.

---

## Sprint 8 — Guest Persistence

Build:

```text
IndexedDB
autosave
restore
reset
```

Definition of done:

Refresh does not destroy a guest project.

---

## Sprint 9 — Authentication

Build:

```text
Supabase Auth
Google
Email
auth modal
guest migration
```

Definition of done:

Guest project can become a permanent project.

---

## Sprint 10 — Projects

Build:

```text
save
load
rename
delete
duplicate
project dashboard
```

Definition of done:

User can manage projects.

---

## Sprint 11 — Sharing

Build:

```text
share token
public page
read-only mode
disable sharing
duplicate
```

Definition of done:

Public URL can open the simulation without login.

---

## Sprint 12 — Polish

Build:

```text
responsive
accessibility
motion
loading states
empty states
error states
analytics
SEO
performance
```

---

# 47. Definition of Done — MVP

MVP is ready for public beta when:

### User

- [ ] Can start without login.
- [ ] Can build a solar system.
- [ ] Can configure appliances.
- [ ] Can customize watts.
- [ ] Can customize schedules.
- [ ] Can connect valid components.
- [ ] Can run simulation.
- [ ] Can inspect energy flow.
- [ ] Can see battery SOC.
- [ ] Can see grid import/export.
- [ ] Can see estimated savings.
- [ ] Can see system warnings.
- [ ] Can refresh without losing guest project.
- [ ] Can sign in only when saving.
- [ ] Can save project.
- [ ] Can share project.
- [ ] Can open shared project read-only.
- [ ] Can duplicate shared project.

### Engineering

- [ ] Simulation engine has deterministic tests.
- [ ] Schema versioning exists.
- [ ] RLS is enabled.
- [ ] Share tokens are secure.
- [ ] Service role key is server-only.
- [ ] Error states are handled.
- [ ] Mobile layout works.
- [ ] Keyboard navigation works.
- [ ] Disclaimer is visible.
- [ ] Production build succeeds.

---

# 48. Product Disclaimer

Display near simulation results:

> **Important:** Simulation results are estimates for planning and educational purposes. Actual system performance depends on site conditions, equipment specifications, installation quality, weather, utility requirements, and professional electrical design.

The simulator must never imply that its result is an approved electrical design.

---

# 49. Future Engineering Roadmap

## Version 0.2

```text
location
monthly simulation
weather
irradiance
seasonal production
roof capacity
shading
```

## Version 0.3

```text
MPPT
string sizing
DC voltage
cable sizing
protection components
BOM
professional reports
```

## Version 0.4

```text
Aeternova product catalog
system packages
quote request
installer handoff
CRM integration
```

## Version 1.0

Position the product as:

> **A visual solar planning platform for homeowners, installers, and solar businesses.**

---

# 50. Development Rules

These rules are mandatory for implementation.

### Rule 1

Do not require login before the user experiences the simulator.

### Rule 2

Do not store simulation output as the source of truth.

### Rule 3

Keep the simulation engine independent from React.

### Rule 4

Every component must have a schema and validation.

### Rule 5

Every connection must pass through the connection validator.

### Rule 6

Every numeric value must have a unit.

### Rule 7

Never silently hide warnings.

### Rule 8

Never silently discard guest work.

### Rule 9

Use semantic design tokens, not hardcoded colors across components.

### Rule 10

Treat simulation results as estimates, not engineering certification.

---

# 51. First Implementation Task

Start with this exact sequence:

```text
1. Bootstrap monorepo
2. Create Next.js web app
3. Install React Flow
4. Install Zustand
5. Install Zod
6. Install shadcn/ui
7. Create design tokens
8. Build application shell
9. Build canvas
10. Build component catalog
11. Build generic node
12. Build inspector
13. Build connection validator
14. Build simulation-engine package
15. Write simulation tests
16. Connect engine to UI
17. Add charts
18. Add IndexedDB
19. Add Supabase Auth
20. Add cloud projects
21. Add sharing
22. Deploy to sim.aeternova.com
```

---

# 52. First Milestone

The first meaningful milestone is **not authentication**.

It is:

> A user opens `sim.aeternova.com`, drags six 550W solar panels, a 5kW inverter, a 10kWh battery, an AC, a refrigerator and a TV onto the canvas, connects them, clicks Run, and immediately sees how energy moves through the system.

Once that works reliably, persistence, authentication, sharing, reports, and commercial Aeternova features can be layered on top.
