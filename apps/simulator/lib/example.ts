import {
  emptyProject,
  projectSchema,
  type ProjectDocument,
} from "@aeternova/schema";
import {
  getDefinition,
  library,
  normalizeEdge,
} from "@aeternova/component-catalog";
export function exampleProject(): ProjectDocument {
  const p = emptyProject();
  p.metadata.name = "Aeternova Family Home";
  const add = (
    id: string,
    type: Parameters<typeof getDefinition>[0],
    x: number,
    y: number,
    data: Record<string, unknown>,
  ) => {
    p.nodes.push({
      id,
      type,
      position: { x, y },
      data: { ...getDefinition(type).defaults, ...data },
    });
  };
  add("solar-1", "solar_panel", 40, 0, {
    name: "Rooftop solar array",
    quantity: 6,
  });
  add("inv-1", "hybrid_inverter", 355, 330, { name: "5 kW hybrid inverter" });
  add("bat-1", "battery", 40, 330, { name: "10 kWh battery" });
  add("grid-1", "grid", 355, 0, { name: "PLN grid" });
  const presets = [
    ["ac-1", "AC 1 PK", 900, 0.8, "18:00", "23:00"],
    ["fridge-1", "Refrigerator", 120, 0.45, "00:00", "00:00"],
    ["tv-1", "LED TV", 100, 1, "19:00", "22:00"],
    ["pump-1", "Water pump", 250, 1, "06:00", "07:00"],
    ["lights-1", "Lamp", 10, 1, "18:00", "23:00"],
  ] as const;
  presets.forEach(([id, name, w, duty, start, end], i) =>
    add(id, "appliance", 690 + (i % 2) * 300, Math.floor(i / 2) * 330, {
      ...library.find((n) => n.label === name)!.defaults,
      name,
      runningWatts: w,
      quantity: name === "Lamp" ? 8 : 1,
      dutyCycle: duty,
      schedule: { start, end, days: [1, 2, 3, 4, 5, 6, 7] },
    }),
  );
  p.edges = [
    {
      id: "solar-inv",
      source: "solar-1",
      target: "inv-1",
      sourceHandle: "pv_out",
      targetHandle: "pv_in",
    },
    {
      id: "battery-inv",
      source: "bat-1",
      target: "inv-1",
      sourceHandle: "dc",
      targetHandle: "battery",
    },
    {
      id: "grid-inv",
      source: "grid-1",
      target: "inv-1",
      sourceHandle: "ac",
      targetHandle: "grid",
    },
    ...presets.map(([id]) => ({
      id: `inv-${id}`,
      source: "inv-1",
      target: id,
      sourceHandle: "ac_out",
      targetHandle: "ac",
    })),
  ];
  return projectSchema.parse(p);
}
export function normalizeDocument(raw: unknown) {
  const p = projectSchema.parse(raw);
  return { ...p, edges: p.edges.map((e) => normalizeEdge(p.nodes, e)) };
}
