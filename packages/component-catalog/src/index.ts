import {
  dataSchemas,
  type ComponentType,
  type ProjectNode,
  type ProjectEdge,
  numeric,
} from "@aeternova/schema";
export type Port = {
  id: string;
  domain: "ac" | "dc" | "pv" | "battery";
  direction: "input" | "output" | "bidirectional";
  required?: boolean;
  conductor?: "positive" | "negative" | "ground";
};
export type Definition = {
  type: ComponentType;
  category: string;
  label: string;
  description: string;
  icon: string;
  ports: Port[];
  defaults: Record<string, unknown>;
};
const definition = (
  type: ComponentType,
  category: string,
  label: string,
  icon: string,
  ports: Port[],
  defaults: Record<string, unknown> = {},
): Definition => ({
  type,
  category,
  label,
  icon,
  description:
    category === "Loads"
      ? "Editable appliance estimate, not a manufacturer specification."
      : `${label} for conceptual energy-flow planning.`,
  ports,
  defaults: dataSchemas[type].parse({ name: label, ...defaults }) as Record<
    string,
    unknown
  >,
});
export const catalog: Definition[] = [
  definition("solar_panel", "Generation", "Solar panel", "Sun", [
    { id: "pv_out", domain: "pv", direction: "output", required: true },
  ]),
  definition(
    "solar_array",
    "Generation",
    "Solar array",
    "Grid2X2",
    [{ id: "pv_out", domain: "pv", direction: "output", required: true }],
    { quantity: 6 },
  ),
  definition("hybrid_inverter", "Conversion", "Hybrid inverter", "Zap", [
    { id: "pv_in", domain: "pv", direction: "input" },
    { id: "battery", domain: "battery", direction: "bidirectional" },
    { id: "ac_out", domain: "ac", direction: "output", required: true },
    { id: "grid", domain: "ac", direction: "bidirectional" },
  ]),
  definition("grid_inverter", "Conversion", "Grid-tied inverter", "Zap", [
    { id: "pv_in", domain: "pv", direction: "input", required: true },
    { id: "ac_out", domain: "ac", direction: "output", required: true },
    { id: "grid", domain: "ac", direction: "bidirectional", required: true },
  ]),
  definition(
    "dc_controller",
    "Conversion",
    "DC/DC controller",
    "SlidersHorizontal",
    [
      { id: "in", domain: "pv", direction: "input", required: true },
      { id: "out", domain: "pv", direction: "output", required: true },
    ],
  ),
  definition("battery", "Storage", "Lithium battery", "BatteryCharging", [
    { id: "dc", domain: "battery", direction: "bidirectional", required: true },
  ]),
  definition(
    "battery_bank",
    "Storage",
    "Battery bank",
    "BatteryCharging",
    [
      {
        id: "dc",
        domain: "battery",
        direction: "bidirectional",
        required: true,
      },
    ],
    { quantity: 2 },
  ),
  definition("grid", "Grid", "PLN grid", "UtilityPole", [
    { id: "ac", domain: "ac", direction: "bidirectional", required: true },
  ]),
  ...(
    [
      "meter",
      "dc_bus",
      "ac_bus",
      "breaker",
      "fuse",
      "cable",
      "switch",
    ] as ComponentType[]
  ).map((type) =>
    definition(
      type,
      "Electrical",
      (
        {
          meter: "Energy meter",
          dc_bus: "DC bus",
          ac_bus: "AC bus",
          breaker: "Breaker",
          fuse: "Fuse",
          cable: "Cable",
          switch: "Switch",
        } as Record<string, string>
      )[type],
      "CircuitBoard",
      [
        {
          id: "in",
          domain: type === "dc_bus" ? "pv" : "ac",
          direction: "input",
          required: true,
        },
        {
          id: "out",
          domain: type === "dc_bus" ? "pv" : "ac",
          direction: "output",
          required: true,
        },
      ],
      { domain: type === "dc_bus" ? "dc" : "ac" },
    ),
  ),
  definition("appliance", "Loads", "Custom appliance", "Plug", [
    { id: "ac", domain: "ac", direction: "input", required: true },
  ]),
];
export const appliances = [
  ["Lamp", 10, "Lightbulb"],
  ["LED TV", 100, "Tv"],
  ["Fan", 45, "Fan"],
  ["Refrigerator", 120, "Refrigerator"],
  ["AC 1 PK", 750, "AirVent"],
  ["AC 1.5 PK", 1100, "AirVent"],
  ["AC 0.5 PK", 500, "AirVent"],
  ["Water pump", 250, "Waves"],
  ["Jet pump", 375, "Waves"],
  ["Rice cooker", 300, "CookingPot"],
  ["Washing machine", 400, "WashingMachine"],
  ["Iron", 350, "Plug"],
  ["Water heater", 1200, "Thermometer"],
  ["Computer", 300, "Monitor"],
  ["Router", 15, "Wifi"],
  ["Microwave", 900, "Microwave"],
  ["Electric stove", 1000, "CookingPot"],
] as const;
function getDefinitionPorts(): Port[] {
  return [
    { id: "in", domain: "ac", direction: "input", required: true },
    { id: "out", domain: "ac", direction: "output" },
  ];
}
export const library = [
  ...catalog,
  definition(
    "hybrid_inverter",
    "Conversion",
    "Off-grid inverter",
    "Zap",
    catalog
      .find((d) => d.type === "hybrid_inverter")!
      .ports.filter((p) => p.id !== "grid"),
    { operatingMode: "off_grid" },
  ),
  definition(
    "dc_controller",
    "Conversion",
    "SCC MPPT",
    "SlidersHorizontal",
    catalog.find((d) => d.type === "dc_controller")!.ports,
  ),
  definition(
    "dc_controller",
    "Conversion",
    "SCC PWM",
    "SlidersHorizontal",
    catalog.find((d) => d.type === "dc_controller")!.ports,
    { controllerType: "pwm" },
  ),
  definition(
    "battery",
    "Storage",
    "Lead-acid battery",
    "BatteryCharging",
    catalog.find((d) => d.type === "battery")!.ports,
    { chemistry: "lead_acid", voltageV: 12 },
  ),
  definition(
    "breaker",
    "Electrical",
    "MCB AC",
    "CircuitBoard",
    catalog.find((d) => d.type === "breaker")!.ports,
  ),
  definition(
    "ac_bus",
    "Electrical",
    "AC socket",
    "Plug",
    getDefinitionPorts(),
    { name: "AC socket" },
  ),
  definition(
    "dc_bus",
    "Electrical",
    "Combiner box",
    "CircuitBoard",
    catalog.find((d) => d.type === "dc_bus")!.ports,
  ),
  definition(
    "breaker",
    "Electrical",
    "MCB DC",
    "CircuitBoard",
    catalog.find((d) => d.type === "breaker")!.ports,
    { domain: "dc" },
  ),
  ...appliances.map(([name, w, icon]) =>
    definition(
      "appliance",
      "Loads",
      name,
      icon,
      [{ id: "ac", domain: "ac", direction: "input", required: true }],
      {
        deviceKind:
          (
            {
              Lightbulb: "lamp",
              Tv: "tv",
              Fan: "fan",
              Refrigerator: "refrigerator",
              AirVent: "ac",
              Waves: "pump",
            } as Record<string, string>
          )[icon] || "generic",
        runningWatts: w,
        ...(name === "Refrigerator"
          ? {
              dutyCycle: 0.45,
              standbyWatts: 5,
              schedule: {
                start: "00:00",
                end: "00:00",
                days: [1, 2, 3, 4, 5, 6, 7],
              },
            }
          : {}),
      },
    ),
  ),
];
export const getDefinition = (type: ComponentType) =>
  catalog.find((c) => c.type === type)!;
function logicalPortsFor(node: ProjectNode): Port[] {
  const base = getDefinition(node.type).ports;
  if (node.type === "hybrid_inverter" && node.data.operatingMode === "off_grid")
    return base.filter((p) => p.id !== "grid");
  if (
    ["breaker", "fuse", "cable", "switch"].includes(node.type) &&
    node.data.domain === "dc"
  )
    return base.map((p) => ({ ...p, domain: "pv" }));
  return base;
}
export function portsFor(node: ProjectNode): Port[] {
  return logicalPortsFor(node).flatMap((port) => [
    { ...port, conductor: "positive" as const },
    {
      ...port,
      id: `${port.id}:negative`,
      conductor: "negative" as const,
      required: false,
    },
    {
      ...port,
      id: `${port.id}:ground`,
      conductor: "ground" as const,
      direction: "bidirectional" as const,
      required: false,
    },
  ]);
}
export function portOccupied(
  edges: ProjectEdge[],
  nodeId: string,
  handle?: string,
) {
  return edges.some(
    (e) =>
      (e.source === nodeId && e.sourceHandle === handle) ||
      (e.target === nodeId && e.targetHandle === handle),
  );
}
export function normalizeEdge(
  nodes: ProjectNode[],
  edge: ProjectEdge,
): ProjectEdge {
  const source = nodes.find((n) => n.id === edge.source),
    target = nodes.find((n) => n.id === edge.target);
  const outputs = source
    ? portsFor(source).filter((p) => p.direction !== "input")
    : [];
  const inputs = target
    ? portsFor(target).filter((p) => p.direction !== "output")
    : [];
  const explicitTarget = inputs.find((p) => p.id === edge.targetHandle);
  const out =
    outputs.find((p) => p.id === edge.sourceHandle) ||
    outputs.find((p) => p.id === "ac_out" && explicitTarget?.domain === "ac") ||
    outputs.find(
      (p) =>
        p.domain === explicitTarget?.domain &&
        p.conductor === explicitTarget?.conductor,
    ) ||
    outputs[0];
  const into =
    explicitTarget ||
    inputs.find(
      (p) => p.domain === out?.domain && p.conductor === out?.conductor,
    );
  return {
    ...edge,
    sourceHandle: edge.sourceHandle || out?.id,
    targetHandle: edge.targetHandle || into?.id,
  };
}
export function connectionError(
  nodes: ProjectNode[],
  edge: ProjectEdge,
): string | null {
  const e = normalizeEdge(nodes, edge),
    a = nodes.find((n) => n.id === e.source),
    b = nodes.find((n) => n.id === e.target);
  if (!a || !b || a.id === b.id) return "Choose two different components.";
  const pa = portsFor(a).find((p) => p.id === e.sourceHandle),
    pb = portsFor(b).find((p) => p.id === e.targetHandle);
  if (!pa || !pb) return "The selected port does not exist.";
  if (pa.direction === "input" || pb.direction === "output")
    return "Connect an output to an input, not two outputs.";
  if (pa.conductor !== pb.conductor)
    return "Connect matching conductors: positive / live, negative / neutral, or ground.";
  if (pa.conductor !== "ground" && pa.domain !== pb.domain)
    return "DC, battery, and AC ports cannot connect directly. Use a compatible inverter or converter.";
  if (a.type === "grid" && b.type === "grid")
    return "Do not connect two grid sources.";
  if (
    ["battery", "battery_bank"].includes(a.type) &&
    ["battery", "battery_bank"].includes(b.type)
  )
    return "Use a battery bank instead of linking battery terminals.";
  return null;
}
export function summary(node: ProjectNode): string {
  const q = numeric(node, "quantity", 1);
  if (node.type.startsWith("solar"))
    return `${q} × ${numeric(node, "ratedPowerW")} W`;
  if (node.type.includes("inverter"))
    return `${numeric(node, "ratedAcKw") * q} kW AC`;
  if (node.type.startsWith("battery"))
    return `${numeric(node, "capacityKwh") * q} kWh`;
  if (node.type === "appliance")
    return `${numeric(node, "runningWatts")} W × ${q}`;
  if (node.type === "grid") return "230 V · AC grid";
  return `${numeric(node, "voltageV", 230)} V · ${node.data.closed === false ? "Open" : "Connected"}`;
}
