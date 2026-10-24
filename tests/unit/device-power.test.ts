import { describe, it, expect } from "vitest";
import { emptyProject, projectSchema } from "@aeternova/schema";
import { library, portsFor } from "@aeternova/component-catalog";
import { simulate, applianceLoad } from "@aeternova/simulation-engine";
function fixture() {
  const p = emptyProject();
  p.nodes = ["Hybrid inverter", "PLN grid", "Breaker", "Fan"].map(
    (label, i) => {
      const def = library.find((d) => d.label === label)!;
      return {
        id: String(i),
        type: def.type,
        position: { x: i * 300, y: 0 },
        data: { ...def.defaults },
      };
    },
  );
  p.nodes[3].data.schedule = {
    start: "00:00",
    end: "00:00",
    days: [1, 2, 3, 4, 5, 6, 7],
  };
  p.edges = [
    {
      id: "grid",
      source: "1",
      sourceHandle: "ac",
      target: "0",
      targetHandle: "grid",
    },
    {
      id: "out",
      source: "0",
      sourceHandle: "ac_out",
      target: "2",
      targetHandle: "in",
    },
    {
      id: "load",
      source: "2",
      sourceHandle: "out",
      target: "3",
      targetHandle: "ac",
    },
  ];
  return p;
}
describe("physical device telemetry", () => {
  it("sums connected watts through a breaker and does not double count duplicate paths", () => {
    const p = fixture();
    p.nodes[3].data.quantity = 3;
    p.edges.push({
      id: "duplicate-path",
      source: "0",
      sourceHandle: "ac_out",
      target: "3",
      targetHandle: "ac",
    });
    const s = simulate(p).steps[48];
    expect(s.inverters["0"].requestedW).toBe(135);
    expect(s.inverters["0"].loadIds).toEqual(["3"]);
    expect(s.devices["3"]).toMatchObject({
      status: "powered",
      suppliedW: 135,
      inverterId: "0",
    });
  });
  it("opens the circuit and removes its demand from the inverter", () => {
    const p = fixture();
    p.nodes[2].data.closed = false;
    const s = simulate(p).steps[48];
    expect(s.inverters["0"].requestedW).toBe(0);
    expect(s.devices["3"]).toMatchObject({ status: "unpowered", suppliedW: 0 });
  });
  it("persists switch and kind; off means zero demand including standby", () => {
    const p = fixture();
    p.nodes[3].data.switchedOn = false;
    p.nodes[3].data.standbyWatts = 5;
    const parsed = projectSchema.parse(JSON.parse(JSON.stringify(p)));
    expect(parsed.nodes[3].data.deviceKind).toBe("fan");
    expect(applianceLoad(parsed.nodes[3], 12, 1)).toBe(0);
    expect(simulate(parsed).steps[48].devices["3"].status).toBe("off");
  });
  it("distinguishes missing supply, overload and grid bypass", () => {
    const p = fixture();
    p.settings.gridEnabled = false;
    expect(simulate(p).steps[48].devices["3"].status).toBe("unpowered");
    p.nodes[0].data.ratedAcKw = 0.1;
    p.nodes[3].data.runningWatts = 200;
    expect(simulate(p).steps[48].devices["3"].status).toBe("overload");
    p.settings.gridEnabled = true;
    const s = simulate(p).steps[48];
    expect(s.inverters["0"].overloaded).toBe(true);
    expect(s.devices["3"]).toMatchObject({ status: "powered", suppliedW: 200 });
  });
  it("keeps standby devices idle even when standby watts are supplied", () => {
    const p = fixture();
    p.nodes[3].data.schedule = {
      start: "18:00",
      end: "23:00",
      days: [1, 2, 3, 4, 5, 6, 7],
    };
    p.nodes[3].data.standbyWatts = 3;
    const s = simulate(p).steps[48];
    expect(s.devices["3"].status).toBe("idle");
    expect(s.devices["3"].suppliedW).toBeCloseTo(3, 8);
  });
  it("off-grid variants expose no grid terminal and cannot use grid bypass", () => {
    const p = fixture();
    p.nodes[0].data.operatingMode = "off_grid";
    expect(portsFor(p.nodes[0]).some((port) => port.id === "grid")).toBe(false);
    const s = simulate(p).steps[48];
    expect(s.devices["3"].status).toBe("unpowered");
    expect(s.gridImportKw).toBe(0);
  });
  it("preserves defaults for older projects", () => {
    const p = fixture();
    delete p.nodes[3].data.switchedOn;
    delete p.nodes[3].data.deviceKind;
    const parsed = projectSchema.parse(p);
    expect(parsed.nodes[3].data.switchedOn).toBe(true);
    expect(simulate(parsed).steps[48].devices["3"].suppliedW).toBe(45);
  });
});
