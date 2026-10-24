# Aeternova Solar Simulator — Design System

## Brand direction

Modern energy technology: clean, optimistic, technical without looking industrial.

The simulator should feel closer to a modern creative tool than an engineering spreadsheet.

## Typography

Primary:
- Inter

Optional marketing/display:
- Plus Jakarta Sans

Numbers/data:
- Inter with tabular numerals.

## Color tokens

Use CSS variables so the palette can evolve with the Aeternova brand.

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

If the existing Aeternova brand kit uses different approved values, map these semantic tokens to the official brand palette rather than changing component semantics.

## Layout

Desktop:
- Topbar: 64px
- Left library: 280px
- Right inspector: 320px
- Bottom simulation panel: 240–300px
- Canvas fills remaining space

Mobile:
- Canvas-first.
- Library and inspector become sheets/drawers.
- Bottom simulation panel becomes expandable.

## Components

### Buttons
- Height: 40px default.
- Radius: 10px.
- Primary: brand.
- Destructive: danger.

### Cards
- Radius: 14px.
- Border 1px.
- Minimal shadow.

### Inputs
- Height: 40px.
- Numeric input should show unit suffix.

Examples:
`550 W`
`5.0 kW`
`10 kWh`
`97 %`

## Canvas

Background:
- subtle dot/grid pattern.

Node:
- white surface.
- 12px radius.
- category icon.
- status indicator.
- power summary.

Selected node:
- visible brand outline.

Connection:
- animated flow particles during simulation.
- direction visually indicated.

## Component colors

Solar: yellow.
Battery: blue.
Inverter: green/brand.
Grid: purple.
Load: neutral/dark.
Warning: amber.
Error: red.

Use color plus icon/text; never rely on color alone.

## Key UI patterns

### System health
`Healthy`, `Attention`, `Critical`.

### Live power strip
```text
Solar  2.84 kW
Load   1.92 kW
Battery +0.72 kW
Grid   0.00 kW
```

### Timeline
- 24-hour view.
- draggable current-time marker.
- play/pause simulation.
- 15-minute stepping.

## UX principles

1. No login before first value.
2. Every numeric setting has a unit.
3. Explain technical concepts inline.
4. Never silently clamp values.
5. Warnings explain what happened and how to fix it.
6. Preserve user work.
7. Use progressive disclosure for advanced settings.

## Accessibility

- WCAG AA contrast.
- Keyboard canvas shortcuts.
- Visible focus.
- Tooltips not required for essential information.
- Screen-reader labels on controls.
- Do not use animation as the only indicator.

## Motion

- 150–220ms microinteractions.
- Smooth node movement.
- Energy-flow animation only while simulation is running.
- Respect `prefers-reduced-motion`.
