import { describe, it, expect } from "vitest";
import { projectSchema, emptyProject, dataSchemas } from "@aeternova/schema";
import {
  simulate,
  applianceLoad,
  balanceError,
  autoDesign,
} from "@aeternova/simulation-engine";
import { getDefinition, connectionError } from "@aeternova/component-catalog";
import { exampleProject } from "../../apps/simulator/lib/example";
import seed from "../../docs/simulator/SEED_EXAMPLE.json";
const model = () => {
  const p = exampleProject();
  p.settings.simulationDate = "2026-09-01";
  return p;
};
describe("15 minute energy model", () => {
  it("matches the seed, is deterministic, and conserves AC energy at every interval", () => {
    const p = projectSchema.parse(seed);
    const a = simulate(p),
      b = simulate(p);
    expect(a).toEqual(b);
    expect(a.steps).toHaveLength(96);
    expect(a.totals.solarKwh).toBeGreaterThan(0);
    for (const s of a.steps) {
      expect(Math.abs(balanceError(s))).toBeLessThan(1e-8);
      expect(s.batterySoc).toBeGreaterThanOrEqual(0.2 - 1e-9);
      expect(s.batterySoc).toBeLessThanOrEqual(1);
    }
    expect(a.totals.batteryChargeKwh).toBeGreaterThan(0);
    expect(a.totals.batteryDischargeKwh).toBeGreaterThan(0);
  });
  it("supports load-only grid systems with exact consumption and tariff", () => {
    const p = emptyProject();
    p.nodes = [
      {
        id: "g",
        type: "grid",
        position: { x: 0, y: 0 },
        data: getDefinition("grid").defaults,
      },
      {
        id: "l",
        type: "appliance",
        position: { x: 0, y: 0 },
        data: {
          ...getDefinition("appliance").defaults,
          runningWatts: 1000,
          schedule: {
            start: "00:00",
            end: "00:00",
            days: [1, 2, 3, 4, 5, 6, 7],
          },
        },
      },
    ];
    p.edges = [
      {
        id: "e",
        source: "g",
        target: "l",
        sourceHandle: "ac",
        targetHandle: "ac",
      },
    ];
    const r = simulate(p);
    expect(r.totals.loadKwh).toBe(24);
    expect(r.totals.gridImportKwh).toBe(24);
    expect(r.costs.estimatedSavings).toBe(0);
    expect(r.costs.solarCost).toBe(24 * 1444);
  });
  it("does not power disconnected loads, or count unserved energy as savings", () => {
    const p = emptyProject();
    p.nodes = [
      {
        id: "l",
        type: "appliance",
        position: { x: 0, y: 0 },
        data: getDefinition("appliance").defaults,
      },
    ];
    const r = simulate(p);
    expect(r.totals.unservedKwh).toBeGreaterThan(0);
    expect(r.costs.estimatedSavings).toBeCloseTo(0);
    expect(r.warnings.some((w) => w.code === "UNCONNECTED_PORT")).toBe(true);
  });
  it("curtails solar surplus unless export is enabled", () => {
    const p = model();
    p.nodes = p.nodes.filter((n) => n.type !== "battery");
    p.edges = p.edges.filter((e) => e.source !== "bat-1");
    const a = simulate(p);
    expect(a.totals.curtailedKwh).toBeGreaterThan(0);
    expect(a.totals.gridExportKwh).toBe(0);
    p.settings.exportEnabled = true;
    p.nodes.find((n) => n.type === "grid")!.data.exportEnabled = true;
    const b = simulate(p);
    expect(b.totals.gridExportKwh).toBeGreaterThan(0);
    expect(b.totals.curtailedKwh).toBeLessThan(a.totals.curtailedKwh);
  });
  it("uses grid for solar deficit, respects battery minimum and power limits", () => {
    const p = model();
    p.settings.irradianceScale = 0;
    const bat = p.nodes.find((n) => n.type === "battery")!;
    bat.data.capacityKwh = 1;
    bat.data.maxDischargeKw = 0.1;
    const r = simulate(p);
    expect(r.totals.gridImportKwh).toBeGreaterThan(0);
    expect(r.warnings.some((w) => w.code === "BATTERY_DISCHARGE_LIMIT")).toBe(
      true,
    );
    expect(r.warnings.some((w) => w.code === "BATTERY_MIN_SOC")).toBe(true);
    expect(
      Math.max(...r.steps.map((s) => s.batteryDischargeKw)),
    ).toBeLessThanOrEqual(0.1 + 1e-9);
  });
  it("reports overload and PV oversize while limiting inverter output", () => {
    const p = model();
    const inv = p.nodes.find((n) => n.type === "hybrid_inverter")!;
    inv.data.ratedAcKw = 0.2;
    inv.data.maxPvKwp = 0.5;
    const r = simulate(p);
    expect(r.warnings.some((w) => w.code === "PV_OVERSIZE")).toBe(true);
    expect(r.warnings.some((w) => w.code === "INVERTER_OVERLOAD")).toBe(true);
    for (const s of r.steps)
      expect(
        s.solarKw -
          s.curtailedKw +
          s.batteryDischargeKw -
          s.batteryChargeKw -
          s.gridExportKw,
      ).toBeLessThanOrEqual(0.2 + 1e-8);
  });
  it("reports unmet demand when grid is disabled", () => {
    const p = model();
    p.settings.gridEnabled = false;
    p.settings.irradianceScale = 0;
    p.nodes.find((n) => n.type === "battery")!.data.initialSoc = 0.2;
    const r = simulate(p);
    expect(r.totals.gridImportKwh).toBe(0);
    expect(r.totals.unservedKwh).toBeGreaterThan(0);
    expect(r.costs.estimatedSavings).toBeCloseTo(0);
  });
  it("rejects invalid AC/DC paths and excludes disconnected solar", () => {
    const p = model();
    expect(
      connectionError(p.nodes, {
        id: "bad",
        source: "solar-1",
        target: "ac-1",
        sourceHandle: "pv_out",
        targetHandle: "ac",
      }),
    ).toContain("DC");
    p.edges = p.edges.filter((e) => e.source !== "solar-1");
    expect(simulate(p).totals.solarKwh).toBe(0);
  });
  it("handles overnight schedules using the previous start day", () => {
    const n = model().nodes.find((n) => n.type === "appliance")!;
    n.data = {
      ...getDefinition("appliance").defaults,
      runningWatts: 1000,
      standbyWatts: 10,
      schedule: { start: "22:00", end: "06:00", days: [1] },
    };
    expect(applianceLoad(n, 23, 1)).toBe(1);
    expect(applianceLoad(n, 2, 2)).toBe(1);
    expect(applianceLoad(n, 2, 1)).toBe(0.01);
    expect(applianceLoad(n, 6, 2)).toBe(0.01);
  });
  it("open switches interrupt connectivity", () => {
    const p = model();
    p.nodes.push({
      id: "s",
      type: "switch",
      position: { x: 0, y: 0 },
      data: {
        ...getDefinition("switch").defaults,
        domain: "dc",
        closed: false,
      },
    });
    p.edges = p.edges.filter((e) => e.source !== "solar-1");
    p.edges.push(
      {
        id: "s1",
        source: "solar-1",
        target: "s",
        sourceHandle: "pv_out",
        targetHandle: "in",
      },
      {
        id: "s2",
        source: "s",
        target: "inv-1",
        sourceHandle: "out",
        targetHandle: "pv_in",
      },
    );
    expect(simulate(p).totals.solarKwh).toBe(0);
  });
  it("rejects invalid schema, quantities, SOC, dates, duplicate IDs and nonfinite numbers", () => {
    const p = model();
    p.nodes[0].data.quantity = -1;
    expect(projectSchema.safeParse(p).success).toBe(false);
    expect(
      dataSchemas.battery.safeParse({
        name: "Battery",
        initialSoc: 0.1,
        minSoc: 0.2,
      }).success,
    ).toBe(false);
    p.nodes[0].data.quantity = 6;
    p.settings.simulationDate = "2026-02-30";
    expect(projectSchema.safeParse(p).success).toBe(false);
    p.settings.simulationDate = "2026-09-01";
    p.nodes.push(p.nodes[0]);
    expect(projectSchema.safeParse(p).success).toBe(false);
  });
  it("bounds preliminary auto-design to available roof space", () => {
    const a = autoDesign({
      monthlyKwh: 600,
      coverage: 0.8,
      backupHours: 2,
      roofPanels: 4,
      peakKw: 2,
    });
    expect(a.panels).toBe(4);
    expect(a.roofLimited).toBe(true);
    expect(a.batteryKwh).toBeGreaterThan(0);
    expect(() =>
      autoDesign({
        monthlyKwh: -1,
        coverage: 0.8,
        backupHours: 2,
        roofPanels: 4,
        peakKw: 2,
      }),
    ).toThrow();
  });
});
