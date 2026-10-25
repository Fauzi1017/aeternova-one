# Aeternova Canvas

A reusable, first-party energy-design canvas. Native pointer events, HTML nodes and an SVG wire layer handle the viewport, selection, group dragging, snapping, terminal connections and cable routing. There is no React Flow dependency. Simulation remains in `@aeternova/simulation-engine`; the simulator adapter passes its live device and inverter results into the renderers.

## Customize the canvas

Import `CanvasSurface` and `@aeternova/canvas/styles.css`. Supply project nodes and callbacks for selection, movement, connections, deletion and drops. `renderNode` and `renderEdges` are render slots; the surface has no dependency on the app's Zustand store. `useCanvas()` exposes screen-to-world conversion, fit-to-view and terminal connection state.

Override `theme` to change `background`, `grid`, `accent` or `gridSize`. Node artwork uses a 240 × 180 coordinate system; the default node footprint is 240 × 260. The simulator includes controls for model angle, rendering mode, grid spacing and background color. These preferences persist in `project.settings.canvas` and survive JSON export/import.

## Customize 3D assets

`assetRegistry` defines enclosure dimensions, depth, color and model family for every catalog component type. `registerAsset(type, definition, factory?)` replaces a definition and optionally its geometry factory. Register overrides before mounting the canvas.

```ts
import { registerAsset, assetRegistry } from '@aeternova/canvas';

registerAsset('hybrid_inverter', {
  ...assetRegistry.hybrid_inverter,
  width: 1.6,
  color: '#e6e9ec',
});
```

A custom factory receives `(node, powered, definition)` and returns a fresh `THREE.Group`. The library adds physical terminal meshes from the same coordinates used by `assetPorts(node, angle)` to project interactive handles. Keep the front face at `depth / 2`, centered on the origin. Each render disposes its geometry/materials, so clone shared geometry/materials before returning a model. External CAD/GLB geometry can be loaded by the integrating application and cloned in the factory. The included models are procedural representations, not dimensionally certified manufacturer CAD assets.

## Rendering lifecycle

`WebGLAsset` uses one shared Three.js WebGL renderer for the whole workspace and copies each completed render into its component canvas. Geometry is rendered on model, power-state or camera changes, rather than continuously. The renderer is released when no assets remain mounted. Terminal positions and wires update with the camera angle. No network textures or third-party asset services are required.

If WebGL initialization fails, the simulator switches to its 2D artwork and corresponding 2D terminal coordinates. A visible status message explains the fallback. The canvas, wiring and simulation stay usable.

## Interaction

- Scroll to zoom around the pointer; Space + drag or middle/right drag to pan.
- Drag a component caption to move it; Shift selects multiple components.
- Drag empty canvas to box-select, F to fit, Escape to cancel a pending cable.
- Click or drag between compatible terminals; keyboard users can use Enter on terminal buttons or the existing connection selectors.
- Select a wire and drag its square grips to move orthogonal segments. Double-click to add a routing point. Reset route in All connections restores automatic routing.
- Delete/Backspace removes the selected components or cable while the canvas has focus.
- Read-only mode disables movement, wiring, deletion and component power toggles.

Tests: `tests/unit/canvas.test.ts`, `tests/unit/cable-routing.test.ts`, and `tests/simulator/native-canvas.spec.ts`.
