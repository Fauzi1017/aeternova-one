import { z } from "zod";
export const componentTypes = [
  "solar_panel",
  "solar_array",
  "hybrid_inverter",
  "grid_inverter",
  "dc_controller",
  "battery",
  "battery_bank",
  "grid",
  "meter",
  "dc_bus",
  "ac_bus",
  "breaker",
  "fuse",
  "cable",
  "switch",
  "appliance",
] as const;
export type ComponentType = (typeof componentTypes)[number];
const number = (min: number, max: number) =>
  z.number().finite().min(min).max(max);
const common = {
  name: z.string().trim().min(1).max(100),
  quantity: number(1, 1000).int().default(1),
  notes: z.string().max(2000).default(""),
};
export const scheduleSchema = z.object({
  start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  days: z
    .array(number(1, 7).int())
    .min(1)
    .max(7)
    .refine((a) => new Set(a).size === a.length, "Days must be unique"),
});
export type Schedule = z.infer<typeof scheduleSchema>;
const solar = z.object({
  ...common,
  ratedPowerW: number(1, 10000).default(550),
  efficiency: number(1, 100).default(21.5),
  temperatureCoefficient: number(-0.02, 0).default(-0.0035),
  shadingFactor: number(0, 1).default(1),
  tiltDeg: number(0, 90).default(15),
  azimuthDeg: number(0, 360).default(180),
  voltageV: number(1, 1500).default(41),
});
const inverter = z.object({
  ...common,
  operatingMode: z.enum(["hybrid", "off_grid"]).default("hybrid"),
  ratedAcKw: number(0.1, 1000).default(5),
  maxPvKwp: number(0.1, 2000).default(6.5),
  efficiency: number(0.01, 1).default(0.97),
  maxChargeKw: number(0, 1000).default(5),
  maxDischargeKw: number(0, 1000).default(5),
  voltageV: number(1, 1500).default(230),
});
const battery = z
  .object({
    ...common,
    chemistry: z.enum(["lifepo4", "lead_acid"]).default("lifepo4"),
    capacityKwh: number(0.01, 10000).default(10),
    initialSoc: number(0, 1).default(0.8),
    minSoc: number(0, 0.99).default(0.2),
    maxChargeKw: number(0, 1000).default(5),
    maxDischargeKw: number(0, 1000).default(5),
    chargeEfficiency: number(0.01, 1).default(0.95),
    dischargeEfficiency: number(0.01, 1).default(0.95),
    voltageV: number(1, 1500).default(48),
  })
  .refine((d) => d.initialSoc >= d.minSoc, {
    message: "Initial SOC must be at least minimum SOC",
    path: ["initialSoc"],
  });
const electrical = z.object({
  ...common,
  voltageV: number(1, 1500).default(230),
  ratedCurrentA: number(0.1, 10000).default(32),
  closed: z.boolean().default(true),
  domain: z.enum(["ac", "dc"]).default("ac"),
});
export const dataSchemas: Record<ComponentType, z.ZodType> = {
  solar_panel: solar,
  solar_array: solar,
  hybrid_inverter: inverter,
  grid_inverter: inverter,
  dc_controller: z.object({
    ...common,
    controllerType: z.enum(["mppt", "pwm"]).default("mppt"),
    efficiency: number(0.01, 1).default(0.98),
    voltageV: number(1, 1500).default(48),
  }),
  battery,
  battery_bank: battery,
  grid: z.object({
    ...common,
    voltageV: number(1, 1500).default(230),
    tariffPerKwh: number(0, 100000).default(1444),
    exportEnabled: z.boolean().default(false),
    exportRatePerKwh: number(0, 100000).default(0),
    enabled: z.boolean().default(true),
  }),
  meter: electrical,
  dc_bus: electrical,
  ac_bus: electrical,
  breaker: electrical,
  fuse: electrical,
  cable: electrical,
  switch: electrical,
  appliance: z.object({
    ...common,
    deviceKind: z
      .enum(["generic", "lamp", "fan", "refrigerator", "ac", "pump", "tv"])
      .default("generic"),
    switchedOn: z.boolean().default(true),
    temperatureC: number(16, 30).default(24),
    runningWatts: number(0, 1000000).default(100),
    standbyWatts: number(0, 100000).default(0),
    dutyCycle: number(0, 1).default(1),
    voltageV: number(1, 1500).default(230),
    schedule: scheduleSchema.default({
      start: "18:00",
      end: "22:00",
      days: [1, 2, 3, 4, 5, 6, 7],
    }),
  }),
};
const nodeSchema = z
  .object({
    id: z.string().min(1).max(100),
    type: z.enum(componentTypes),
    position: z.object({
      x: number(-100000, 100000),
      y: number(-100000, 100000),
    }),
    data: z.record(z.string(), z.unknown()),
  })
  .superRefine((node, ctx) => {
    const r = dataSchemas[node.type].safeParse(node.data);
    if (!r.success)
      for (const issue of r.error.issues)
        ctx.addIssue({
          code: "custom",
          path: ["data", ...issue.path],
          message: issue.message,
        });
  })
  .transform((node) => ({
    ...node,
    data: dataSchemas[node.type].parse(node.data) as Record<string, unknown>,
  }));
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => {
    const d = new Date(v + "T00:00:00Z");
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, "Invalid date");
export const projectSchema = z
  .object({
    schemaVersion: z.literal(1),
    metadata: z.object({
      name: z.string().trim().min(1).max(120),
      description: z.string().max(2000).default(""),
      currency: z.literal("IDR"),
      createdAt: z.string().datetime().default("2026-09-01T00:00:00.000Z"),
      updatedAt: z.string().datetime().optional(),
    }),
    settings: z.object({
      canvas: z
        .object({
          renderMode: z.enum(["2d", "3d"]).default("3d"),
          angle: number(-40, 40).default(18),
          gridSize: z
            .union([z.literal(8), z.literal(20), z.literal(40)])
            .default(20),
          background: z
            .string()
            .regex(/^#[0-9a-fA-F]{6}$/)
            .default("#f5f7f3"),
        })
        .optional(),
      timezone: z.literal("Asia/Jakarta").default("Asia/Jakarta"),
      simulationDate: date,
      timeStepMinutes: z.literal(15),
      tariffPerKwh: number(0, 100000).default(1444),
      cellTemperatureC: number(-20, 100).default(45),
      irradianceScale: number(0, 1.5).default(1),
      gridEnabled: z.boolean().default(true),
      exportEnabled: z.boolean().default(false),
      exportRatePerKwh: number(0, 100000).default(0),
    }),
    nodes: z.array(nodeSchema).max(150),
    edges: z
      .array(
        z.object({
          id: z.string().min(1).max(100),
          source: z.string(),
          target: z.string(),
          sourceHandle: z.string().optional(),
          targetHandle: z.string().optional(),
          cable: z
            .object({
              color: z
                .string()
                .regex(/^#[0-9a-fA-F]{6}$/)
                .optional(),
              sizeMm2: z
                .enum(["1.5", "2.5", "4", "6", "10", "16", "25"])
                .default("2.5"),
              ratedCurrentA: number(0.1, 10000).default(20),
              points: z
                .array(
                  z.object({
                    x: number(-100000, 100000),
                    y: number(-100000, 100000),
                  }),
                )
                .max(50)
                .default([]),
            })
            .optional(),
        }),
      )
      .max(300),
  })
  .superRefine((p, ctx) => {
    const ids = new Set(p.nodes.map((n) => n.id));
    if (ids.size !== p.nodes.length)
      ctx.addIssue({
        code: "custom",
        path: ["nodes"],
        message: "Duplicate node IDs",
      });
    if (new Set(p.edges.map((e) => e.id)).size !== p.edges.length)
      ctx.addIssue({
        code: "custom",
        path: ["edges"],
        message: "Duplicate edge IDs",
      });
    for (const [i, e] of p.edges.entries())
      if (!ids.has(e.source) || !ids.has(e.target) || e.source === e.target)
        ctx.addIssue({
          code: "custom",
          path: ["edges", i],
          message: "Connection endpoint is missing or self-connected",
        });
  });
export type ProjectDocument = z.infer<typeof projectSchema>;
export type ProjectNode = ProjectDocument["nodes"][number];
export type ProjectEdge = ProjectDocument["edges"][number];
export const numeric = (node: ProjectNode, key: string, fallback = 0) =>
  typeof node.data[key] === "number" ? (node.data[key] as number) : fallback;
export function emptyProject(): ProjectDocument {
  return projectSchema.parse({
    schemaVersion: 1,
    metadata: {
      name: "Untitled solar design",
      currency: "IDR",
      createdAt: new Date().toISOString(),
    },
    settings: {
      timezone: "Asia/Jakarta",
      simulationDate: new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Jakarta",
      }),
      timeStepMinutes: 15,
      tariffPerKwh: 1444,
    },
    nodes: [],
    edges: [],
  });
}
