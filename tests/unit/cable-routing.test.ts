import { describe, expect, it } from "vitest";
import {
  cableRoute,
  roundedCablePath,
} from "../../apps/simulator/lib/cable-routing";

describe("cable routing", () => {
  it("leaves terminal faces and produces only horizontal or vertical runs", () => {
    for (const sourceTop of [true, false])
      for (const targetTop of [true, false]) {
        const source = { x: 100, y: 100 },
          target = { x: 330, y: 250 };
        const route = cableRoute(source, target, sourceTop, targetTop);
        expect(route[0]).toEqual(source);
        expect(route.at(-1)).toEqual(target);
        expect(Math.sign(route[1].y - source.y)).toBe(sourceTop ? -1 : 1);
        expect(Math.sign(route.at(-2)!.y - target.y)).toBe(targetTop ? -1 : 1);
        expect(
          route
            .slice(1)
            .every((p, i) => p.x === route[i].x || p.y === route[i].y),
        ).toBe(true);
      }
  });
  it("preserves manual routing points and rounds corners without invalid coordinates", () => {
    const bend = { x: 208, y: 176 };
    const route = cableRoute(
      { x: 100, y: 100 },
      { x: 330, y: 250 },
      false,
      true,
      [bend],
    );
    expect(route).toContainEqual(bend);
    expect(
      route.slice(1).every((p, i) => p.x === route[i].x || p.y === route[i].y),
    ).toBe(true);
    expect(roundedCablePath(route)).toContain(" Q ");
    expect(roundedCablePath(route)).not.toMatch(/NaN|Infinity/);
  });
});
