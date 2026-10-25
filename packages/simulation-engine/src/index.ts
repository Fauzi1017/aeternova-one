import {
  projectSchema,
  numeric,
  type ProjectDocument,
  type ProjectNode,
  type Schedule,
} from "@aeternova/schema";
import {
  connectionError,
  normalizeEdge,
  portsFor,
} from "@aeternova/component-catalog";
export type SimulationWarning = {
  code: string;
  severity: "info" | "warning" | "error";
  message: string;
  fix: string;
  nodeId?: string;
};
export type DevicePower = {
  requestedW: number;
  suppliedW: number;
  status: "off" | "idle" | "powered" | "unpowered" | "overload";
  inverterId?: string;
};
export type InverterPower = {
  requestedW: number;
  suppliedW: number;
  capacityW: number;
  overloaded: boolean;
  loadIds: string[];
};
export type SimulationStep = {
  devices: Record<string, DevicePower>;
  inverters: Record<string, InverterPower>;
  timestamp: string;
  hour: number;
  solarKw: number;
  loadKw: number;
  batteryChargeKw: number;
  batteryDischargeKw: number;
  gridImportKw: number;
  gridExportKw: number;
  batterySoc: number;
  unservedKw: number;
  curtailedKw: number;
};
export type SimulationResult = {
  steps: SimulationStep[];
  totals: {
    solarKwh: number;
    loadKwh: number;
    gridImportKwh: number;
    gridExportKwh: number;
    batteryChargeKwh: number;
    batteryDischargeKwh: number;
    unservedKwh: number;
    curtailedKwh: number;
  };
  peaks: { loadKw: number; solarKw: number };
  costs: {
    baselineCost: number;
    solarCost: number;
    estimatedSavings: number;
    monthlyGridCost: number;
    monthlySavings: number;
  };
  selfConsumption: number;
  warnings: SimulationWarning[];
};
export const irradianceCurve = [
  0, 0, 0, 0, 0, 0.03, 0.12, 0.25, 0.42, 0.6, 0.78, 0.91, 1, 0.98, 0.9, 0.76,
  0.58, 0.36, 0.16, 0.04, 0, 0, 0, 0, 0,
];
export function irradiance(hour: number) {
  const i = Math.floor(hour);
  return (
    (irradianceCurve[i] || 0) * (1 - (hour - i)) +
    (irradianceCurve[i + 1] || 0) * (hour - i)
  );
}
function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
export function applianceActive(node: ProjectNode, hour: number, day: number) {
  if (node.data.switchedOn === false) return false;
  const s = node.data.schedule as Schedule,
    start = minutes(s.start),
    end = minutes(s.end),
    time = hour * 60;
  let active = false;
  if (start === end) active = s.days.includes(day);
  else if (start < end)
    active = s.days.includes(day) && time >= start && time < end;
  else
    active =
      (time >= start && s.days.includes(day)) ||
      (time < end && s.days.includes(day === 1 ? 7 : day - 1));
  return active;
}
export function applianceLoad(node: ProjectNode, hour: number, day: number) {
  if (node.data.switchedOn === false) return 0;
  return (
    (numeric(node, "quantity", 1) *
      (applianceActive(node, hour, day)
        ? numeric(node, "runningWatts") * numeric(node, "dutyCycle", 1)
        : numeric(node, "standbyWatts"))) /
    1000
  );
}
export function solarPower(
  node: ProjectNode,
  hour: number,
  temperature = 45,
  scale = 1,
) {
  const temperatureFactor = Math.max(
    0,
    Math.min(
      1.5,
      1 + numeric(node, "temperatureCoefficient", -0.0035) * (temperature - 25),
    ),
  );
  return (
    ((numeric(node, "ratedPowerW") * numeric(node, "quantity", 1)) / 1000) *
    irradiance(hour) *
    scale *
    temperatureFactor *
    numeric(node, "shadingFactor", 1)
  );
}
const passive = new Set([
  "meter",
  "dc_bus",
  "ac_bus",
  "breaker",
  "fuse",
  "cable",
  "switch",
  "dc_controller",
]);
export function simulate(raw: unknown): SimulationResult {
  const p = projectSchema.parse(raw);
  const warnings: SimulationWarning[] = [];
  const warned = new Set<string>();
  const warn = (
    code: string,
    severity: SimulationWarning["severity"],
    message: string,
    fix: string,
    nodeId?: string,
  ) => {
    const key = code + ":" + (nodeId || "");
    if (!warned.has(key)) {
      warned.add(key);
      warnings.push({ code, severity, message, fix, nodeId });
    }
  };
  // Return and protective-earth conductors do not create energy-transfer paths.
  const edges = p.edges
    .filter(
      (e) => !e.sourceHandle?.includes(":") && !e.targetHandle?.includes(":"),
    )
    .map((e) => normalizeEdge(p.nodes, e))
    .filter((e) => {
      const error = connectionError(p.nodes, e);
      if (error) {
        warn(
          "INVALID_CONNECTION",
          "error",
          error,
          "Reconnect compatible ports.",
          e.target,
        );
        return false;
      }
      return true;
    });
  for (const n of p.nodes) {
    for (const port of portsFor(n).filter((pt) => pt.required)) {
      if (
        !edges.some(
          (e) =>
            (e.source === n.id && e.sourceHandle === port.id) ||
            (e.target === n.id && e.targetHandle === port.id),
        )
      )
        warn(
          "UNCONNECTED_PORT",
          "warning",
          `${n.data.name}: ${port.id} is not connected.`,
          "Connect the required port to include this component.",
          n.id,
        );
    }
  }
  function trace(start: ProjectNode, handle: string) {
    const found = new Map<string, ProjectNode>();
    const visited = new Set<string>([start.id]);
    const visit = (id: string, first: boolean) => {
      for (const e of edges) {
        if (
          first &&
          !(
            (e.source === id && e.sourceHandle === handle) ||
            (e.target === id && e.targetHandle === handle)
          )
        )
          continue;
        const other =
          e.source === id ? e.target : e.target === id ? e.source : null;
        if (!other || visited.has(other)) continue;
        visited.add(other);
        const n = p.nodes.find((n) => n.id === other)!;
        if (passive.has(n.type)) {
          if (n.data.closed !== false) {
            found.set(n.id, n);
            visit(n.id, false);
          }
        } else found.set(n.id, n);
      }
    };
    visit(start.id, true);
    return [...found.values()];
  }
  const inverters = p.nodes.filter((n) => n.type.includes("inverter"));
  const assigned = new Set<string>();
  const systems = inverters.map((inv) => {
    const solarPath = trace(inv, "pv_in");
    const bat = trace(inv, "battery").filter((n) =>
      n.type.startsWith("battery"),
    );
    const ac = [...trace(inv, "ac_out"), ...trace(inv, "grid")];
    const unique = (nodes: ProjectNode[]) =>
      nodes.filter((n) => {
        if (assigned.has(n.id)) {
          warn(
            "AMBIGUOUS_TOPOLOGY",
            "error",
            `${n.data.name} has multiple inverter paths.`,
            "Use one inverter per electrical island; parallel-inverter controls are not modeled.",
            n.id,
          );
          return false;
        }
        assigned.add(n.id);
        return true;
      });
    return {
      inv,
      solar: unique(solarPath.filter((n) => n.type.startsWith("solar"))),
      controllers: solarPath.filter((n) => n.type === "dc_controller"),
      batteries: unique(bat),
      loads: unique([
        ...new Map(
          ac.filter((n) => n.type === "appliance").map((n) => [n.id, n]),
        ).values(),
      ]),
      grid: ac.find((n) => n.type === "grid" && n.data.enabled !== false),
    };
  });
  const loads = p.nodes.filter((n) => n.type === "appliance");
  const batteries = p.nodes.filter((n) => n.type.startsWith("battery"));
  const energy = new Map(
    batteries.map((n) => [
      n.id,
      numeric(n, "capacityKwh") *
        numeric(n, "quantity", 1) *
        numeric(n, "initialSoc"),
    ]),
  );
  const capacityTotal = batteries.reduce(
    (a, n) => a + numeric(n, "capacityKwh") * numeric(n, "quantity", 1),
    0,
  );
  const directGridLoads = new Set<string>();
  if (p.settings.gridEnabled)
    for (const grid of p.nodes.filter(
      (n) => n.type === "grid" && n.data.enabled !== false,
    ))
      for (const n of trace(grid, "ac"))
        if (n.type === "appliance" && !assigned.has(n.id))
          directGridLoads.add(n.id);
  if (!systems.some((s) => s.solar.length))
    warn(
      "NO_GENERATION",
      "warning",
      "No solar generation is connected.",
      "Connect a solar panel or array to an inverter PV input.",
    );
  if (batteries.some((n) => numeric(n, "initialSoc") > numeric(n, "minSoc")))
    warn(
      "INITIAL_STORAGE",
      "info",
      "The first day can use energy already stored in the battery.",
      "Daily savings include initial stored energy; do not treat this as recurring solar production.",
    );
  if (p.nodes.some((n) => passive.has(n.type)))
    warn(
      "IDEAL_ELECTRICAL",
      "info",
      "Buses, cables, switches, and protection devices use an ideal connectivity model.",
      "Cable losses, trip coordination, and electrical safety ratings require professional design.",
    );
  const steps: SimulationStep[] = [];
  const dt = 0.25;
  const day =
    new Date(p.settings.simulationDate + "T12:00:00+07:00").getUTCDay() || 7;
  for (let i = 0; i < 96; i++) {
    const hour = i / 4,
      loadById = new Map(loads.map((n) => [n.id, applianceLoad(n, hour, day)]));
    const step: SimulationStep = {
      timestamp: `${p.settings.simulationDate}T${String(Math.floor(hour)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}:00+07:00`,
      hour,
      devices: Object.fromEntries(
        loads.map((n) => [
          n.id,
          {
            requestedW: (loadById.get(n.id) || 0) * 1000,
            suppliedW: 0,
            status: n.data.switchedOn === false ? "off" : "unpowered",
          },
        ]),
      ),
      inverters: {},
      solarKw: 0,
      loadKw: [...loadById.values()].reduce((a, b) => a + b, 0),
      batteryChargeKw: 0,
      batteryDischargeKw: 0,
      gridImportKw: 0,
      gridExportKw: 0,
      batterySoc: 0,
      unservedKw: 0,
      curtailedKw: 0,
    };
    const served = new Set<string>();
    for (const system of systems) {
      const { inv, solar, batteries: bank, loads: connected, grid } = system;
      const gridOn =
        p.settings.gridEnabled &&
        !!grid &&
        inv.data.operatingMode !== "off_grid";
      const rated = numeric(inv, "ratedAcKw") * numeric(inv, "quantity", 1),
        pvLimit = numeric(inv, "maxPvKwp") * numeric(inv, "quantity", 1);
      let demand = connected.reduce(
        (sum, n) => sum + (loadById.get(n.id) || 0),
        0,
      );
      const requested = demand;
      for (const n of connected) served.add(n.id);
      if (demand > rated)
        warn(
          "INVERTER_OVERLOAD",
          "warning",
          `${inv.data.name}: load exceeds ${rated} kW inverter output.`,
          "Reduce simultaneous loads or increase inverter rating. Grid bypass may supply the deficit.",
          inv.id,
        );
      const nominal = solar.reduce(
        (sum, n) =>
          sum + (numeric(n, "ratedPowerW") * numeric(n, "quantity", 1)) / 1000,
        0,
      );
      if (nominal > pvLimit)
        warn(
          "PV_OVERSIZE",
          "warning",
          `${inv.data.name}: ${nominal.toFixed(2)} kWp exceeds its ${pvLimit} kWp PV limit.`,
          "Reduce panel capacity or choose an inverter with sufficient PV input.",
          inv.id,
        );
      const dc =
        solar.reduce(
          (sum, n) =>
            sum +
            solarPower(
              n,
              hour,
              p.settings.cellTemperatureC,
              p.settings.irradianceScale,
            ),
          0,
        ) *
        system.controllers.reduce((a, n) => a * numeric(n, "efficiency", 1), 1);
      const availableAc =
        Math.min(dc, pvLimit) * numeric(inv, "efficiency", 0.97);
      let solarAc = Math.min(availableAc, rated);
      let clipped = Math.max(0, availableAc - rated);
      if (inv.type === "grid_inverter" && !gridOn) {
        clipped += solarAc;
        solarAc = 0;
        warn(
          "GRID_REQUIRED",
          "error",
          "Grid-tied inverter cannot run without an active grid connection.",
          "Connect the grid or use a suitable hybrid/off-grid configuration.",
          inv.id,
        );
      }
      // solarKw includes potential AC generation; curtailment makes the balance explicit.
      step.solarKw += solarAc + clipped;
      step.curtailedKw += clipped;
      const direct = Math.min(demand, solarAc);
      demand -= direct;
      let surplus = solarAc - direct;
      let chargeBudget =
        numeric(inv, "maxChargeKw") * numeric(inv, "quantity", 1);
      let dischargeBudget = Math.min(
        numeric(inv, "maxDischargeKw") * numeric(inv, "quantity", 1),
        Math.max(0, rated - direct),
      );
      for (const bat of bank) {
        const cap = numeric(bat, "capacityKwh") * numeric(bat, "quantity", 1),
          min = cap * numeric(bat, "minSoc");
        let stored = energy.get(bat.id)!;
        const chargeEff = numeric(bat, "chargeEfficiency", 0.95),
          dischargeEff = numeric(bat, "dischargeEfficiency", 0.95);
        if (surplus > 0) {
          const limit = Math.min(
            numeric(bat, "maxChargeKw") * numeric(bat, "quantity", 1),
            chargeBudget,
          );
          const charge = Math.min(
            surplus,
            limit,
            Math.max(0, cap - stored) / dt / chargeEff,
          );
          if (surplus > limit && stored < cap - 1e-8)
            warn(
              "BATTERY_CHARGE_LIMIT",
              "warning",
              `${bat.data.name}: surplus exceeds charge power limit.`,
              "Excess energy is exported or curtailed; review battery and inverter charge limits.",
              bat.id,
            );
          stored += charge * dt * chargeEff;
          surplus -= charge;
          chargeBudget -= charge;
          step.batteryChargeKw += charge;
        } else if (demand > 0) {
          const limit = Math.min(
            numeric(bat, "maxDischargeKw") * numeric(bat, "quantity", 1),
            dischargeBudget,
          );
          const discharge = Math.min(
            demand,
            limit,
            (Math.max(0, stored - min) * dischargeEff) / dt,
          );
          if (demand > limit && stored > min + 1e-8)
            warn(
              "BATTERY_DISCHARGE_LIMIT",
              "warning",
              `${bat.data.name}: demand exceeds discharge power limit.`,
              "Reduce demand or review battery/inverter discharge limits.",
              bat.id,
            );
          stored -= (discharge * dt) / dischargeEff;
          demand -= discharge;
          dischargeBudget -= discharge;
          step.batteryDischargeKw += discharge;
          if (stored <= min + 1e-8 && demand > 0)
            warn(
              "BATTERY_MIN_SOC",
              "warning",
              `${bat.data.name} reached minimum state of charge.`,
              "Increase storage, reduce loads, or retain grid backup.",
              bat.id,
            );
        }
        energy.set(bat.id, Math.max(min, Math.min(cap, stored)));
      }
      const supplied = Math.max(0, requested - (gridOn ? 0 : demand));
      step.inverters[inv.id] = {
        requestedW: requested * 1000,
        suppliedW: supplied * 1000,
        capacityW: rated * 1000,
        overloaded: requested > rated,
        loadIds: connected.map((n) => n.id),
      };
      for (const n of connected) {
        const device = step.devices[n.id];
        device.inverterId = inv.id;
        // Proportional allocation is an interval energy estimate, not a motor/voltage solver.
        device.suppliedW =
          requested > 0 ? (device.requestedW * supplied) / requested : 0;
        device.status =
          n.data.switchedOn === false
            ? "off"
            : device.requestedW === 0
              ? "idle"
              : device.suppliedW + 1e-6 < device.requestedW
                ? requested > rated
                  ? "overload"
                  : "unpowered"
                : !applianceActive(n, hour, day)
                  ? "idle"
                  : "powered";
      }
      if (gridOn) {
        step.gridImportKw += demand;
        if (p.settings.exportEnabled && grid?.data.exportEnabled !== false)
          step.gridExportKw += surplus;
        else step.curtailedKw += surplus;
      } else {
        step.unservedKw += demand;
        step.curtailedKw += surplus;
      }
    }
    for (const n of loads)
      if (!served.has(n.id)) {
        const demand = loadById.get(n.id)!;
        if (directGridLoads.has(n.id)) {
          step.gridImportKw += demand;
          step.devices[n.id].suppliedW = demand * 1000;
          step.devices[n.id].status =
            n.data.switchedOn === false
              ? "off"
              : demand > 0 && applianceActive(n, hour, day)
                ? "powered"
                : "idle";
        } else step.unservedKw += demand;
      }
    step.batterySoc = capacityTotal
      ? [...energy.values()].reduce((a, b) => a + b, 0) / capacityTotal
      : 0;
    steps.push(step);
  }
  const total = (key: keyof SimulationStep) =>
    steps.reduce((a, s) => a + Number(s[key]) * dt, 0);
  const totals = {
    solarKwh: total("solarKw"),
    loadKwh: total("loadKw"),
    gridImportKwh: total("gridImportKw"),
    gridExportKwh: total("gridExportKw"),
    batteryChargeKwh: total("batteryChargeKw"),
    batteryDischargeKwh: total("batteryDischargeKw"),
    unservedKwh: total("unservedKw"),
    curtailedKwh: total("curtailedKw"),
  };
  if (totals.gridImportKwh > 1e-8)
    warn(
      "GRID_IMPORT_REQUIRED",
      "info",
      "The grid supplies part of the daily demand.",
      "Review consumption timing, PV, and storage to reduce grid dependence.",
    );
  if (totals.unservedKwh > 1e-8)
    warn(
      "UNSERVED_LOAD",
      "error",
      `${totals.unservedKwh.toFixed(2)} kWh of demand cannot be supplied.`,
      "Connect loads, enable grid backup, or increase generation/storage. Unserved energy is not counted as savings.",
    );
  const peakLoad = Math.max(...steps.map((s) => s.loadKw));
  if (peakLoad > 10)
    warn(
      "HIGH_PEAK_LOAD",
      "warning",
      `Peak load is ${peakLoad.toFixed(2)} kW.`,
      "Check simultaneous demand and installation capacity.",
    );
  const baselineCost = totals.loadKwh * p.settings.tariffPerKwh,
    solarCost =
      totals.gridImportKwh * p.settings.tariffPerKwh -
      totals.gridExportKwh * p.settings.exportRatePerKwh;
  const savings =
    baselineCost - solarCost - totals.unservedKwh * p.settings.tariffPerKwh;
  return {
    steps,
    totals,
    peaks: {
      loadKw: peakLoad,
      solarKw: Math.max(...steps.map((s) => s.solarKw)),
    },
    costs: {
      baselineCost,
      solarCost,
      estimatedSavings: savings,
      monthlyGridCost: solarCost * 30,
      monthlySavings: savings * 30,
    },
    selfConsumption: totals.solarKwh
      ? Math.max(
          0,
          1 - (totals.gridExportKwh + totals.curtailedKwh) / totals.solarKwh,
        )
      : 0,
    warnings,
  };
}
export function autoDesign(input: {
  monthlyKwh: number;
  coverage: number;
  backupHours: number;
  roofPanels: number;
  peakKw: number;
}) {
  if (
    !Number.isFinite(input.monthlyKwh) ||
    input.monthlyKwh <= 0 ||
    input.coverage < 0 ||
    input.coverage > 1 ||
    input.backupHours < 0 ||
    input.roofPanels < 0 ||
    input.peakKw < 0 ||
    Object.values(input).some((v) => !Number.isFinite(v))
  )
    throw new Error(
      "Enter valid consumption, coverage, backup, roof, and peak values.",
    );
  const daily = input.monthlyKwh / 30;
  const yieldHours = 4;
  const ideal = Math.ceil((daily * input.coverage) / (0.55 * yieldHours));
  const panels = Math.min(ideal, Math.floor(input.roofPanels));
  const pvKwp = panels * 0.55;
  const inverterKw = Math.ceil(Math.max(pvKwp / 1.2, input.peakKw) * 2) / 2;
  const batteryKwh = Math.ceil(
    (input.peakKw * input.backupHours) / (0.8 * 0.95),
  );
  const generated = pvKwp * yieldHours;
  return {
    panels,
    pvKwp,
    inverterKw,
    batteryKwh,
    dailyGeneration: generated,
    gridDependence: Math.max(0, daily - generated),
    roofLimited: panels < ideal,
    assumption:
      "Preliminary estimate: 4 kWh/kWp/day, 80% usable storage, 95% discharge efficiency; no site or weather assessment.",
  };
}
export function balanceError(s: SimulationStep) {
  return (
    s.solarKw +
    s.batteryDischargeKw +
    s.gridImportKw -
    (s.loadKw -
      s.unservedKw +
      s.batteryChargeKw +
      s.gridExportKw +
      s.curtailedKw)
  );
}
export type { ProjectDocument };
