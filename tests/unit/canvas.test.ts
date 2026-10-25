import { describe, expect, it } from "vitest";
import {
  fitViewport,
  toWorld,
  zoomAt,
} from "../../packages/canvas/src/geometry";
import {
  assetPorts,
  createDeviceAsset,
  disposeAsset,
} from "../../packages/canvas/src/assets";
import { catalog } from "../../packages/component-catalog/src/index";
import { emptyProject, projectSchema } from "../../packages/schema/src/index";

describe("Aeternova canvas engine", () => {
  it("keeps the world point under the cursor stationary during zoom", () => {
    const viewport = { x: 80, y: -25, zoom: 0.65 },
      cursor = { x: 450, y: 230 };
    const before = toWorld(cursor, viewport),
      after = toWorld(cursor, zoomAt(viewport, cursor, 1.5));
    expect(after.x).toBeCloseTo(before.x, 8);
    expect(after.y).toBeCloseTo(before.y, 8);
  });
  it("fits negative and positive node coordinates inside the viewport", () => {
    const nodes = [
      { position: { x: -500, y: -300 } },
      { position: { x: 700, y: 400 } },
    ];
    const v = fitViewport(nodes, 1000, 700);
    for (const { position: p } of nodes) {
      expect(p.x * v.zoom + v.x).toBeGreaterThanOrEqual(0);
      expect((p.x + 240) * v.zoom + v.x).toBeLessThanOrEqual(1000);
      expect((p.y + 260) * v.zoom + v.y).toBeLessThanOrEqual(700);
    }
  });
  it("creates all catalog models with projected terminals inside their artwork", () => {
    for (const d of catalog) {
      const node = {
        id: d.type,
        type: d.type,
        position: { x: 0, y: 0 },
        data: d.defaults,
      };
      const asset = createDeviceAsset(node, true);
      expect(asset.children.length).toBeGreaterThan(1);
      for (const angle of [-40, 0, 40])
        for (const port of assetPorts(node, angle)) {
          expect(port.x).toBeGreaterThan(0);
          expect(port.x).toBeLessThan(240);
          expect(port.y).toBeGreaterThan(0);
          expect(port.y).toBeLessThan(180);
        }
      disposeAsset(asset);
    }
  });
  it("preserves canvas customization through project export and import", () => {
    const p = emptyProject();
    p.settings.canvas = {
      renderMode: "3d",
      angle: -24,
      gridSize: 8,
      background: "#eef4fa",
    };
    expect(
      projectSchema.parse(JSON.parse(JSON.stringify(p))).settings.canvas,
    ).toEqual(p.settings.canvas);
  });
});
