import * as THREE from "three";
import { portsFor, type Port } from "@aeternova/component-catalog";
import type { ComponentType, ProjectNode } from "@aeternova/schema";

export type ConnectorKind = "mc4" | "lug" | "screw" | "plug";

export type AssetDefinition = {
  width: number;
  height: number;
  depth: number;
  color: string;
  shape:
    | "panel"
    | "battery"
    | "inverter"
    | "controller"
    | "breaker"
    | "fuse"
    | "switch"
    | "bus"
    | "cable"
    | "meter"
    | "grid"
    | "load";
};

/** Public registry: override dimensions, materials or the mesh factory per device. */
export const assetRegistry: Record<ComponentType, AssetDefinition> = {
  solar_panel: {
    width: 1.56,
    height: 1.88,
    depth: 0.1,
    color: "#102a43",
    shape: "panel",
  },
  solar_array: {
    width: 1.9,
    height: 1.84,
    depth: 0.14,
    color: "#102a43",
    shape: "panel",
  },
  battery: {
    width: 1.08,
    height: 1.72,
    depth: 0.52,
    color: "#142c44",
    shape: "battery",
  },
  battery_bank: {
    width: 1.54,
    height: 1.82,
    depth: 0.62,
    color: "#102a43",
    shape: "battery",
  },
  hybrid_inverter: {
    width: 1.62,
    height: 1.72,
    depth: 0.44,
    color: "#edf3f5",
    shape: "inverter",
  },
  grid_inverter: {
    width: 1.52,
    height: 1.68,
    depth: 0.42,
    color: "#e6eff2",
    shape: "inverter",
  },
  dc_controller: {
    width: 1.38,
    height: 1.34,
    depth: 0.38,
    color: "#1f8a8a",
    shape: "controller",
  },
  grid: {
    width: 0.92,
    height: 1.9,
    depth: 0.34,
    color: "#9db0b8",
    shape: "grid",
  },
  meter: {
    width: 1.16,
    height: 1.52,
    depth: 0.44,
    color: "#edf3f5",
    shape: "meter",
  },
  dc_bus: {
    width: 1.86,
    height: 0.72,
    depth: 0.36,
    color: "#102a43",
    shape: "bus",
  },
  ac_bus: {
    width: 1.86,
    height: 0.72,
    depth: 0.36,
    color: "#173c4d",
    shape: "bus",
  },
  breaker: {
    width: 0.88,
    height: 1.58,
    depth: 0.44,
    color: "#edf2f4",
    shape: "breaker",
  },
  fuse: {
    width: 0.72,
    height: 1.48,
    depth: 0.38,
    color: "#e9eff1",
    shape: "fuse",
  },
  cable: {
    width: 1.68,
    height: 0.66,
    depth: 0.28,
    color: "#1b3647",
    shape: "cable",
  },
  switch: {
    width: 1.02,
    height: 1.38,
    depth: 0.42,
    color: "#e8eff1",
    shape: "switch",
  },
  appliance: {
    width: 1.32,
    height: 1.54,
    depth: 0.52,
    color: "#e8f0f2",
    shape: "load",
  },
};

export function assetCamera(angle = 18) {
  const camera = new THREE.OrthographicCamera(
    -1.95,
    1.95,
    1.4625,
    -1.4625,
    0.1,
    30,
  );
  const radians = THREE.MathUtils.degToRad(angle);
  camera.position.set(
    Math.sin(radians) * 7.2,
    angle === 0 ? 0.08 : 2.1,
    Math.cos(radians) * 7.2,
  );
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  return camera;
}

function connectorKindFor(node: ProjectNode, port: Port): ConnectorKind {
  const group = port.id.split(":")[0];
  if (
    node.type === "solar_panel" ||
    node.type === "solar_array" ||
    group === "pv_in" ||
    group === "pv_out"
  ) {
    return port.conductor === "ground" ? "lug" : "mc4";
  }
  if (
    node.type === "battery" ||
    node.type === "battery_bank" ||
    node.type === "dc_bus" ||
    group === "battery"
  ) {
    return "lug";
  }
  if (node.type === "appliance") {
    return "plug";
  }
  return "screw";
}

function groupNameFor(portId: string) {
  const raw = portId.split(":")[0];
  return (
    (
      {
        pv_out: "PV",
        pv_in: "PV IN",
        battery: "BAT",
        ac_out: "AC OUT",
        grid: "GRID",
        dc: "DC",
        ac: "AC",
        in: "IN",
        out: "OUT",
      } as Record<string, string>
    )[raw] ?? raw.toUpperCase()
  );
}

function conductorLabel(port: Port) {
  if (port.conductor === "ground") return "PE";
  if (port.conductor === "negative") return port.domain === "ac" ? "N" : "−";
  return port.domain === "ac" ? "L" : "+";
}

export function assetPorts(node: ProjectNode, angle = 18) {
  const definition = assetRegistry[node.type];
  const ports = portsFor(node);
  const camera = assetCamera(angle);

  // Determine real physical mount faces (top vs bottom) per electrical component
  const isTopPort = (p: Port) => {
    if (node.type === "battery" || node.type === "battery_bank") return true;
    if (node.type === "solar_panel" || node.type === "solar_array")
      return false;
    if (node.type === "hybrid_inverter" || node.type === "grid_inverter")
      return false;
    if (node.type === "grid" || node.type === "appliance") return false;
    // DIN-rail / inline electrical hardware: top = input, bottom = output
    return p.direction === "input";
  };

  const topPorts = ports.filter(isTopPort);
  const bottomPorts = ports.filter((p) => !isTopPort(p));

  const layoutRow = (row: Port[]) => {
    // Group by logical terminal block (e.g. pv_in, battery, ac_out, grid)
    const groups: Port[][] = [];
    for (const p of row) {
      const g = p.id.split(":")[0];
      const existing = groups.find((arr) => arr[0].id.split(":")[0] === g);
      if (existing) existing.push(p);
      else groups.push([p]);
    }
    const totalPorts = row.length;
    const totalGaps = Math.max(0, groups.length - 1);
    const usableW =
      totalPorts > 6
        ? Math.min(definition.width * 1.38, 2.55)
        : Math.min(definition.width * 0.94, 1.92);
    const intraStep =
      totalPorts > 6
        ? Math.min(0.175, usableW / (totalPorts + totalGaps * 0.65))
        : Math.min(0.24, usableW / Math.max(1, totalPorts));
    const groupGap = totalGaps > 0 ? intraStep * 0.8 : 0;

    const coords = new Map<string, number>();
    let cursor = 0;
    const widths: number[] = [];
    groups.forEach((grp, gi) => {
      if (gi > 0) cursor += groupGap;
      grp.forEach((p, pi) => {
        if (pi > 0) cursor += intraStep;
        widths.push(cursor);
        coords.set(p.id, cursor);
      });
    });
    const span = widths.length ? widths[widths.length - 1] : 0;
    for (const [k, v] of coords) coords.set(k, v - span / 2);
    return coords;
  };

  const topX = layoutRow(topPorts);
  const bottomX = layoutRow(bottomPorts);

  return ports.map((port) => {
    const top = isTopPort(port);
    const x = (top ? topX.get(port.id) : bottomX.get(port.id)) ?? 0;

    let y = (top ? 1 : -1) * (definition.height * 0.49);
    let z = definition.depth * 0.32 + 0.08;

    if (node.type === "battery" || node.type === "battery_bank") {
      y = definition.height * 0.53;
      z = 0.04;
    } else if (node.type === "solar_panel" || node.type === "solar_array") {
      y = -definition.height * 0.51;
      z = definition.depth * 0.5 + 0.07;
    } else if (
      node.type === "hybrid_inverter" ||
      node.type === "grid_inverter"
    ) {
      y = -definition.height * 0.52;
      z = definition.depth * 0.28 + 0.06;
    } else if (node.type === "appliance") {
      y = -definition.height * 0.49;
      z = definition.depth * 0.46 + 0.06;
    } else if (node.type === "grid") {
      y = -definition.height * 0.46;
      z = definition.depth * 0.5 + 0.08;
    } else {
      y = (top ? 1 : -1) * (definition.height * 0.49);
      z = definition.depth * 0.36 + 0.06;
    }

    const world = new THREE.Vector3(x, y, z);
    const projected = world.clone().project(camera);
    const px = Math.min(232, Math.max(8, (projected.x + 1) * 120));
    const py = Math.min(172, Math.max(8, (1 - projected.y) * 90));

    return {
      ...port,
      world,
      x: px,
      y: py,
      position: top ? ("top" as const) : ("bottom" as const),
      connector: connectorKindFor(node, port),
      groupLabel: groupNameFor(port.id),
      label: conductorLabel(port),
    };
  });
}

export type AssetFactory = (
  node: ProjectNode,
  powered: boolean,
  definition: AssetDefinition,
) => THREE.Group;

const customFactories = new Map<ComponentType, AssetFactory>();

export function registerAsset(
  type: ComponentType,
  definition: AssetDefinition,
  factory?: AssetFactory,
) {
  assetRegistry[type] = definition;
  if (factory) customFactories.set(type, factory);
}

function conductorHex(port: Port) {
  if (port.conductor === "ground") return "#22a055";
  if (port.domain === "ac") {
    return port.conductor === "negative" ? "#2563eb" : "#e09f24";
  }
  return port.conductor === "negative" ? "#1e293b" : "#dc3545";
}

function applianceVariant(node: ProjectNode) {
  const kind = String(node.data.deviceKind || "").toLowerCase();
  const name = String(node.data.name || "").toLowerCase();
  if (kind === "fan" || name.includes("fan") || name.includes("kipas"))
    return "fan";
  if (kind === "lamp" || name.includes("lamp") || name.includes("led lamp"))
    return "lamp";
  if (kind === "ac" || name.includes("ac ") || name.includes("air"))
    return "ac";
  if (kind === "refrigerator" || name.includes("fridge") || name.includes("kulkas"))
    return "refrigerator";
  if (kind === "tv" || name.includes("tv")) return "tv";
  if (kind === "pump" || name.includes("pump") || name.includes("pompa"))
    return "pump";
  if (name.includes("wash") || name.includes("cuci")) return "washing";
  if (name.includes("microwave")) return "microwave";
  if (name.includes("rice") || name.includes("stove") || name.includes("cooker"))
    return "cooker";
  if (name.includes("computer") || name.includes("pc") || name.includes("laptop"))
    return "computer";
  if (name.includes("router") || name.includes("wifi")) return "router";
  return "generic";
}

export function createDeviceAsset(node: ProjectNode, powered: boolean) {
  const d = assetRegistry[node.type];
  const group =
    customFactories.get(node.type)?.(node, powered, d) ?? new THREE.Group();

  const std = (
    color: string,
    metalness = 0.18,
    roughness = 0.38,
    emissive?: string,
    emissiveIntensity = 0,
  ) =>
    new THREE.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      ...(emissive ? { emissive, emissiveIntensity } : {}),
    });

  const addBox = (
    w: number,
    h: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    color: string,
    metalness = 0.16,
    roughness = 0.4,
    emissive?: string,
    emissiveIntensity = 0,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, depth),
      std(color, metalness, roughness, emissive, emissiveIntensity),
    );
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };

  const addCyl = (
    rt: number,
    rb: number,
    h: number,
    x: number,
    y: number,
    z: number,
    color: string,
    axis: "x" | "y" | "z" = "z",
    metalness = 0.6,
    roughness = 0.28,
    segs = 20,
    emissive?: string,
    emissiveIntensity = 0,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segs),
      std(color, metalness, roughness, emissive, emissiveIntensity),
    );
    if (axis === "z") mesh.rotation.x = Math.PI / 2;
    else if (axis === "x") mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };

  // Subtle studio contact shadow disc at base for physical grounding
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(d.width, 0.9) * 0.56, 32),
    new THREE.MeshBasicMaterial({
      color: "#102a43",
      transparent: true,
      opacity: 0.08,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -d.height * 0.56, -0.05);
  group.add(shadow);

  if (!customFactories.has(node.type)) {
    const front = d.depth / 2;

    if (d.shape === "panel") {
      // Real monocrystalline solar module or twin-panel solar array with anodized frame & MC4 junction box
      const isArray = node.type === "solar_array";
      const cols = isArray ? 2 : 1;
      const panelW = isArray ? d.width / 2 - 0.04 : d.width;
      const panelH = d.height - 0.14;

      // Rear mounting aluminum rails
      for (const ry of [-panelH * 0.3, panelH * 0.3]) {
        addBox(d.width * 0.94, 0.07, 0.08, 0, ry + 0.04, -0.08, "#8fa3ad", 0.72, 0.3);
      }

      for (let c = 0; c < cols; c++) {
        const cx = isArray ? (c === 0 ? -panelW / 2 - 0.03 : panelW / 2 + 0.03) : 0;
        // Back panel body
        addBox(panelW, panelH, d.depth, cx, 0.04, 0, "#0b2036", 0.35, 0.22);
        // White backsheet thin layer
        addBox(panelW - 0.08, panelH - 0.08, 0.012, cx, 0.04, front + 0.002, "#e8f0f4", 0.05, 0.6);

        // Monocrystalline half-cut silicon cells with silver busbars
        const cellCols = isArray ? 3 : 4;
        const cellRows = 6;
        const cw = (panelW - 0.12) / cellCols;
        const ch = (panelH - 0.12) / cellRows;
        for (let ix = 0; ix < cellCols; ix++) {
          for (let iy = 0; iy < cellRows; iy++) {
            const cellX = cx - (panelW - 0.12) / 2 + (ix + 0.5) * cw;
            const cellY = 0.04 - (panelH - 0.12) / 2 + (iy + 0.5) * ch;
            const tone =
              (ix + iy) % 2 === 0
                ? powered
                  ? "#123a63"
                  : "#102d4c"
                : powered
                  ? "#174673"
                  : "#14375a";
            addBox(cw - 0.025, ch - 0.025, 0.016, cellX, cellY, front + 0.01, tone, 0.52, 0.16);
          }
          // Vertical silver busbar ribbon
          const ribX = cx - (panelW - 0.12) / 2 + (ix + 0.5) * cw;
          addBox(0.009, panelH - 0.14, 0.019, ribX, 0.04, front + 0.012, "#c8d8e0", 0.85, 0.2);
        }

        // Brushed silver anodized aluminum frame perimeter
        const frameT = 0.045;
        for (const sx of [-1, 1])
          addBox(frameT, panelH + 0.02, d.depth + 0.03, cx + sx * (panelW / 2), 0.04, 0.005, "#c5d3d9", 0.78, 0.25);
        for (const sy of [-1, 1])
          addBox(panelW + 0.04, frameT, d.depth + 0.03, cx, 0.04 + sy * (panelH / 2), 0.005, "#c5d3d9", 0.78, 0.25);
      }

      // Bottom IP68 junction box + teal Aeternova label badge
      addBox(0.68, 0.22, 0.12, 0, -d.height * 0.43, front + 0.02, "#142636", 0.25, 0.45);
      addBox(0.28, 0.05, 0.02, 0, -d.height * 0.43, front + 0.085, "#1f8a8a", 0.3, 0.35);
    } else if (d.shape === "inverter") {
      // Authentic wall-mount Hybrid / Grid-Tied Inverter in Pearl White + Deep Navy + Aeternova Teal
      const isHybrid = node.type === "hybrid_inverter";
      // Rear extruded aluminum heatsink fins
      for (let i = 0; i < 9; i++) {
        const fx = -d.width * 0.44 + (i * d.width * 0.88) / 8;
        addBox(0.045, d.height * 0.86, 0.14, fx, 0.03, -d.depth / 2 - 0.04, "#7e95a0", 0.75, 0.3);
      }
      // Main powder-coated aluminum housing
      addBox(d.width, d.height * 0.88, d.depth, 0, 0.06, 0, d.color, 0.22, 0.32);
      // Signature Aeternova Teal top & lower accent trim
      addBox(d.width + 0.02, 0.1, d.depth + 0.02, 0, d.height * 0.46, 0, "#1f8a8a", 0.35, 0.3);
      // Recessed deep navy glass display fascia
      addBox(d.width * 0.68, d.height * 0.34, 0.04, 0, 0.2, front + 0.015, "#0d2236", 0.45, 0.18);
      // Backlit OLED screen
      addBox(
        d.width * 0.48,
        d.height * 0.18,
        0.02,
        0,
        0.24,
        front + 0.035,
        powered ? "#1b9e99" : "#223b47",
        0.15,
        0.2,
        powered ? "#2dd4bf" : "#000000",
        powered ? 0.55 : 0,
      );
      // Solar Gold / Teal telemetry LED indicators
      addCyl(0.024, 0.024, 0.02, -0.2, 0.07, front + 0.04, powered ? "#f4b942" : "#4a616d", "z", 0.2, 0.3, 14, powered ? "#f4b942" : undefined, powered ? 0.8 : 0);
      addCyl(0.024, 0.024, 0.02, 0, 0.07, front + 0.04, powered ? "#2dd4bf" : "#4a616d", "z", 0.2, 0.3, 14, powered ? "#2dd4bf" : undefined, powered ? 0.8 : 0);
      addCyl(0.024, 0.024, 0.02, 0.2, 0.07, front + 0.04, isHybrid ? "#52c7a3" : "#6b8290", "z", 0.2, 0.3, 14);
      // Side rotary DC isolator dial (left edge)
      addCyl(0.09, 0.09, 0.09, -d.width / 2 - 0.02, -0.05, 0.04, "#102a43", "x", 0.3, 0.4);
      addBox(0.06, 0.14, 0.04, -d.width / 2 - 0.06, -0.05, 0.04, "#d9483b", 0.2, 0.4);
      // Lower ventilation louver slots
      for (let i = 0; i < 5; i++) {
        addBox(d.width * 0.72, 0.024, 0.02, 0, -0.18 - i * 0.055, front + 0.01, "#9eb1ba", 0.4, 0.45);
      }
      // Bottom metallic connection gland manifold bar
      addBox(d.width * 0.96, 0.22, d.depth * 0.86, 0, -d.height * 0.42, 0.02, "#102a43", 0.45, 0.38);
      // Corner stainless mounting screws
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          addCyl(0.026, 0.026, 0.025, sx * d.width * 0.43, 0.06 + sy * d.height * 0.36, front + 0.015, "#a6b8c2", "z", 0.8, 0.22);
        }
      }
    } else if (d.shape === "controller") {
      // Rugged finned anodized Aeternova Teal MPPT / PWM Solar Charge Controller
      // Back finned aluminum radiator plate
      for (let i = 0; i < 8; i++) {
        const fx = -d.width * 0.44 + (i * d.width * 0.88) / 7;
        addBox(0.05, d.height * 0.9, 0.12, fx, 0, -d.depth / 2 - 0.02, "#0d263b", 0.65, 0.32);
      }
      // Signature Aeternova Teal die-cast front casing
      addBox(d.width, d.height * 0.84, d.depth, 0, 0, 0, "#1f8a8a", 0.38, 0.34);
      // Deep Navy LCD & heatsink bezel
      addBox(d.width * 0.78, d.height * 0.46, 0.05, 0, 0.08, front + 0.015, "#102a43", 0.3, 0.35);
      // LCD solar charge readout
      addBox(
        d.width * 0.56,
        d.height * 0.24,
        0.02,
        0,
        0.13,
        front + 0.04,
        powered ? "#f4b942" : "#3a545d",
        0.15,
        0.25,
        powered ? "#f4b942" : "#000000",
        powered ? 0.42 : 0,
      );
      // Dual navigation buttons under screen
      addCyl(0.038, 0.038, 0.025, -0.16, -0.08, front + 0.042, "#dce8eb", "z", 0.4, 0.3);
      addCyl(0.038, 0.038, 0.025, 0.16, -0.08, front + 0.042, "#dce8eb", "z", 0.4, 0.3);
      // Top & bottom terminal block shrouds
      addBox(d.width * 0.86, 0.14, d.depth * 0.8, 0, d.height * 0.43, 0.02, "#0f2437", 0.3, 0.45);
      addBox(d.width * 0.86, 0.14, d.depth * 0.8, 0, -d.height * 0.43, 0.02, "#0f2437", 0.3, 0.45);
    } else if (d.shape === "battery") {
      // Authentic LiFePO4 wall/rack battery pack or dual-module Battery Bank
      const isBank = node.type === "battery_bank";
      if (isBank) {
        // Steel rack frame & base feet
        addBox(d.width + 0.06, 0.09, d.depth + 0.08, 0, -d.height * 0.46, 0, "#0b1a29", 0.65, 0.35);
        // Two stacked LiFePO4 modules
        for (const my of [-0.36, 0.34]) {
          addBox(d.width, 0.62, d.depth, 0, my, 0, "#102a43", 0.35, 0.36);
          addBox(d.width * 0.94, 0.5, 0.03, 0, my, front + 0.015, "#193b59", 0.28, 0.4);
          // Teal module accent stripe
          addBox(d.width * 0.96, 0.05, 0.04, 0, my + 0.22, front + 0.02, "#1f8a8a", 0.35, 0.3);
          // 5-segment SOC LED bar
          for (let s = 0; s < 5; s++) {
            const lit = powered && s < 4;
            addBox(
              0.08,
              0.045,
              0.02,
              -0.28 + s * 0.12,
              my + 0.02,
              front + 0.035,
              lit ? (s === 0 ? "#f4b942" : "#2dd4bf") : "#2a4354",
              0.15,
              0.3,
              lit ? (s === 0 ? "#f4b942" : "#2dd4bf") : undefined,
              lit ? 0.65 : 0,
            );
          }
          // Rack carry handles
          for (const sx of [-1, 1]) {
            addBox(0.05, 0.24, 0.06, sx * (d.width * 0.43), my, front + 0.04, "#9fb3bd", 0.78, 0.25);
          }
        }
        // Inter-module heavy copper parallel bridge on side
        addBox(0.07, 0.76, 0.07, -d.width * 0.44, 0, 0.14, "#c97a3a", 0.82, 0.24);
      } else {
        // Single sleek LiFePO4 battery module
        addBox(d.width, d.height * 0.88, d.depth, 0, -0.04, 0, "#102a43", 0.32, 0.36);
        // Top terminal cap deck
        addBox(d.width + 0.04, 0.16, d.depth + 0.04, 0, d.height * 0.41, 0, "#1c3f5e", 0.3, 0.4);
        // Front brushed slate plate + Aeternova Teal stripe
        addBox(d.width * 0.84, d.height * 0.62, 0.03, 0, -0.06, front + 0.012, "#1a3854", 0.3, 0.38);
        addBox(d.width * 0.86, 0.07, 0.04, 0, 0.36, front + 0.018, "#1f8a8a", 0.35, 0.3);
        // Illuminated 5-bar SOC status meter
        for (let s = 0; s < 5; s++) {
          const lit = powered && s < 4;
          addBox(
            0.09,
            0.055,
            0.02,
            -0.24 + s * 0.12,
            0.14,
            front + 0.032,
            lit ? (s === 0 ? "#f4b942" : "#2dd4bf") : "#284152",
            0.15,
            0.3,
            lit ? (s === 0 ? "#f4b942" : "#2dd4bf") : undefined,
            lit ? 0.7 : 0,
          );
        }
        // Built-in BMS toggle & voltage readout plate
        addBox(d.width * 0.5, 0.22, 0.02, 0, -0.22, front + 0.03, "#0c1f33", 0.25, 0.4);
        addBox(0.16, 0.08, 0.04, 0, -0.22, front + 0.045, "#f4b942", 0.3, 0.35);
      }
    } else if (d.shape === "meter") {
      // Compact DIN-rail Bi-Directional Smart Energy Meter
      addBox(d.width, d.height * 0.86, d.depth, 0, 0, 0, d.color, 0.12, 0.4);
      // Aeternova Teal DIN header band
      addBox(d.width + 0.01, 0.18, d.depth * 0.9, 0, d.height * 0.32, 0.02, "#1f8a8a", 0.25, 0.35);
      // Recessed LCD display housing
      addBox(d.width * 0.78, 0.44, 0.04, 0, 0.04, front + 0.018, "#102a43", 0.3, 0.3);
      addBox(
        d.width * 0.64,
        0.28,
        0.02,
        0,
        0.06,
        front + 0.036,
        powered ? "#7ee2d4" : "#627b82",
        0.1,
        0.25,
        powered ? "#39bfb9" : undefined,
        powered ? 0.4 : 0,
      );
      // Pulse LED (Solar Gold) + IR port
      addCyl(0.028, 0.028, 0.02, -0.22, -0.24, front + 0.025, powered ? "#f4b942" : "#708188", "z", 0.2, 0.3, 14, powered ? "#f4b942" : undefined, powered ? 0.75 : 0);
      addCyl(0.042, 0.042, 0.025, 0.22, -0.24, front + 0.025, "#102a43", "z", 0.5, 0.3);
      // Top & bottom shrouded terminal rails
      addBox(d.width * 0.94, 0.16, d.depth * 0.82, 0, d.height * 0.43, 0.02, "#cfdbe0", 0.2, 0.45);
      addBox(d.width * 0.94, 0.16, d.depth * 0.82, 0, -d.height * 0.43, 0.02, "#cfdbe0", 0.2, 0.45);
    } else if (d.shape === "breaker") {
      // Authentic 2-Pole DIN-Rail Miniature Circuit Breaker (MCB)
      const closed = node.data.closed !== false;
      // Stepped DIN body
      addBox(d.width, d.height * 0.88, d.depth * 0.78, 0, 0, -0.04, "#e6edf0", 0.1, 0.42);
      addBox(d.width, d.height * 0.46, d.depth * 0.36, 0, 0, front - 0.04, "#f4f7f9", 0.1, 0.36);
      // Center seam between 2 poles
      addBox(0.018, d.height * 0.88, d.depth + 0.01, 0, 0, 0, "#9ab0b8", 0.2, 0.5);
      // Curved toggle recess
      addBox(d.width * 0.74, 0.34, 0.05, 0, -0.02, front + 0.05, "#1b3347", 0.25, 0.42);
      // Status indicator window (I-ON Teal / O-OFF Red)
      addBox(
        d.width * 0.46,
        0.09,
        0.025,
        0,
        0.24,
        front + 0.055,
        closed ? "#1f8a8a" : "#d9483b",
        0.2,
        0.3,
        closed ? "#2dd4bf" : "#ef4444",
        0.4,
      );
      // Physical linked 2-pole toggle lever angled UP (ON) or DOWN (OFF)
      const lever = addBox(
        d.width * 0.64,
        0.13,
        0.2,
        0,
        closed ? 0.07 : -0.1,
        front + 0.12,
        closed ? "#102a43" : "#b93832",
        0.25,
        0.35,
      );
      lever.rotation.x = closed ? -0.45 : 0.45;
      // Curve rating stripe
      addBox(d.width * 0.7, 0.06, 0.02, 0, -0.32, front + 0.01, "#1f8a8a", 0.25, 0.35);
    } else if (d.shape === "fuse") {
      // Authentic DIN-Rail 10x38mm Cylindrical Fuse Holder
      addBox(d.width, d.height * 0.88, d.depth, 0, 0, 0, "#e8eff2", 0.12, 0.4);
      // Hinged dark navy cartridge bay
      addBox(d.width * 0.74, d.height * 0.48, 0.08, 0, 0, front + 0.03, "#102a43", 0.25, 0.38);
      // Visible ceramic cylindrical fuse cartridge with brass end caps
      addCyl(0.11, 0.11, 0.44, 0, 0, front + 0.07, "#f5ecd7", "y", 0.15, 0.45);
      addCyl(0.116, 0.116, 0.11, 0, 0.18, front + 0.07, "#d4a238", "y", 0.82, 0.22);
      addCyl(0.116, 0.116, 0.11, 0, -0.18, front + 0.07, "#d4a238", "y", 0.82, 0.22);
      // Indicator LED
      addCyl(0.03, 0.03, 0.02, 0, 0.34, front + 0.04, powered ? "#f4b942" : "#6b7d85", "z", 0.2, 0.3, 14, powered ? "#f4b942" : undefined, powered ? 0.7 : 0);
    } else if (d.shape === "switch") {
      // Weatherproof IP65 Rotary Isolator Disconnect Switch
      const closed = node.data.closed !== false;
      addBox(d.width, d.height * 0.84, d.depth, 0, 0, 0, "#e8eff2", 0.15, 0.38);
      // Signature Solar Gold safety escutcheon plate
      addBox(d.width * 0.66, d.width * 0.66, 0.04, 0, 0, front + 0.02, "#f4b942", 0.2, 0.35);
      // Circular rotary collar
      addCyl(0.22, 0.24, 0.07, 0, 0, front + 0.055, "#102a43", "z", 0.3, 0.38);
      // Rotary handle bar — vertical when ON, horizontal when OFF
      const knob = addBox(0.1, 0.4, 0.1, 0, 0, front + 0.11, closed ? "#1f8a8a" : "#d9483b", 0.25, 0.35);
      knob.rotation.z = closed ? 0 : Math.PI / 2;
    } else if (d.shape === "bus") {
      // Industrial Copper DC Busbar / Teal AC Distribution Block with Studs & Clear Cover
      const isDc = node.type === "dc_bus";
      // Insulated polymer mounting base
      addBox(d.width, d.height * 0.82, d.depth * 0.72, 0, 0, -0.04, isDc ? "#102a43" : "#163b4b", 0.25, 0.42);
      // Solid heavy copper (DC) or nickel-brass (AC) conductor bar
      addBox(d.width * 0.84, 0.24, 0.12, 0, 0, front * 0.35, isDc ? "#c97a3a" : "#c7d3d8", 0.86, 0.2);
      // Row of stainless M6 stud bolts along the bar
      for (let i = 0; i < 5; i++) {
        const bx = -d.width * 0.34 + (i * d.width * 0.68) / 4;
        addCyl(0.055, 0.055, 0.14, bx, 0, front + 0.01, "#d8e2e6", "z", 0.85, 0.2, 6);
      }
      // Subtle tinted protective acrylic cover edge rails
      addBox(d.width * 0.96, 0.05, d.depth, 0, d.height * 0.38, 0, isDc ? "#d9483b" : "#1f8a8a", 0.25, 0.35);
      addBox(d.width * 0.96, 0.05, d.depth, 0, -d.height * 0.38, 0, "#102a43", 0.25, 0.35);
    } else if (d.shape === "cable") {
      // Industrial IP68 Inline Junction / Conduit Coupler
      addBox(d.width * 0.66, d.height * 0.76, d.depth, 0, 0, 0, "#163247", 0.3, 0.4);
      addBox(d.width * 0.56, 0.1, 0.04, 0, 0, front + 0.02, "#1f8a8a", 0.35, 0.3);
      // Twin IP68 compression cable glands left & right
      for (const sx of [-1, 1]) {
        addCyl(0.14, 0.14, 0.22, sx * (d.width * 0.4), 0, 0, "#2b4557", "x", 0.4, 0.4, 8);
        addCyl(0.09, 0.11, 0.16, sx * (d.width * 0.5), 0, 0, "#0d1f30", "x", 0.25, 0.5);
      }
    } else if (d.shape === "grid") {
      // Authentic Indonesian PLN Utility Pole + kWh Smart Meter Box
      // Concrete/steel utility pole mast
      addCyl(0.09, 0.11, d.height * 0.96, 0, 0, -0.06, "#8fa3ad", "y", 0.35, 0.6);
      // Galvanized crossarm + 3 porcelain insulators
      addBox(d.width * 1.5, 0.09, 0.11, 0, d.height * 0.36, -0.04, "#4b626e", 0.65, 0.35);
      for (const ix of [-0.52, 0, 0.52]) {
        addCyl(0.065, 0.075, 0.18, ix, d.height * 0.46, -0.04, "#c98b5b", "y", 0.25, 0.25, 14);
      }
      // Weatherproof PLN kWh meter enclosure mounted on pole
      addBox(d.width * 0.88, d.height * 0.5, d.depth, 0, -0.08, 0.07, "#eef4f6", 0.15, 0.36);
      // Teal/Gold PLN header stripe
      addBox(d.width * 0.89, 0.11, d.depth + 0.01, 0, 0.34, 0.07, "#f4b942", 0.2, 0.35);
      // Digital kWh screen + keypad
      addBox(d.width * 0.62, 0.22, 0.03, 0, 0.1, front + 0.08, powered ? "#1f8a8a" : "#3a5059", 0.2, 0.25, powered ? "#2dd4bf" : undefined, powered ? 0.35 : 0);
      addBox(d.width * 0.56, 0.24, 0.025, 0, -0.2, front + 0.08, "#102a43", 0.2, 0.45);
    } else {
      // Real distinct 3D appliances!
      const variant = applianceVariant(node);
      if (variant === "fan") {
        // Weighted base + chrome stand + radial guard + 5 teal aerodynamic blades
        addCyl(0.46, 0.52, 0.1, 0, -0.68, 0, "#102a43", "y", 0.35, 0.4);
        addCyl(0.055, 0.065, 0.82, 0, -0.25, -0.02, "#bccbd1", "y", 0.82, 0.2);
        // Rear motor housing
        addCyl(0.18, 0.16, 0.28, 0, 0.28, -0.1, "#163652", "z", 0.4, 0.35);
        // Outer protective wire ring (torus)
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.56, 0.032, 12, 36),
          std("#9cb2bc", 0.72, 0.25),
        );
        ring.position.set(0, 0.28, 0.08);
        group.add(ring);
        // 5 sculpted Aeternova Teal fan blades
        for (let i = 0; i < 5; i++) {
          const blade = addBox(
            0.16,
            0.44,
            0.025,
            Math.cos((i * 2 * Math.PI) / 5) * 0.24,
            0.28 + Math.sin((i * 2 * Math.PI) / 5) * 0.24,
            0.09,
            powered ? "#29b5b0" : "#5e7d8a",
            0.25,
            0.3,
          );
          blade.rotation.z = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        }
        addCyl(0.12, 0.12, 0.09, 0, 0.28, 0.13, "#f4b942", "z", 0.5, 0.28);
      } else if (variant === "lamp") {
        // Sculpted LED A60 Bulb with glowing Solar Gold diffuser + finned heatsink + E27 screw base
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.5, 32, 24),
          new THREE.MeshStandardMaterial({
            color: powered ? "#fff7db" : "#e5ecf0",
            emissive: powered ? "#f4b942" : "#000000",
            emissiveIntensity: powered ? 0.95 : 0,
            roughness: 0.18,
            metalness: 0.05,
          }),
        );
        bulb.position.set(0, 0.28, 0);
        group.add(bulb);
        // Heat-sink collar
        addCyl(0.32, 0.22, 0.34, 0, -0.22, 0, "#edf3f5", "y", 0.35, 0.35);
        // E27 threaded brass Edison screw base
        addCyl(0.2, 0.18, 0.34, 0, -0.52, 0, "#b8c6cc", "y", 0.85, 0.22);
        for (let t = 0; t < 4; t++) {
          const thread = new THREE.Mesh(
            new THREE.TorusGeometry(0.2, 0.016, 8, 24),
            std("#d4a238", 0.85, 0.22),
          );
          thread.rotation.x = Math.PI / 2;
          thread.position.set(0, -0.4 - t * 0.065, 0);
          group.add(thread);
        }
      } else if (variant === "ac") {
        // Split-system wall-mounted Air Conditioner indoor unit
        addBox(1.72, 0.64, 0.44, 0, 0.1, 0, "#f2f6f8", 0.12, 0.32);
        addBox(1.66, 0.06, 0.03, 0, 0.32, 0.23, "#1f8a8a", 0.25, 0.3);
        // Dark louver air vent
        addBox(1.52, 0.14, 0.05, 0, -0.1, 0.22, "#102a43", 0.3, 0.35);
        // Deflector vane angled open when powered
        const vane = addBox(1.48, 0.07, 0.04, 0, -0.15, 0.25, "#dce6eb", 0.2, 0.35);
        vane.rotation.x = powered ? 0.55 : 0;
        // Temp LED readout
        addBox(
          0.26,
          0.1,
          0.02,
          0.52,
          0.12,
          0.23,
          powered ? "#2dd4bf" : "#3a5059",
          0.15,
          0.25,
          powered ? "#2dd4bf" : undefined,
          powered ? 0.7 : 0,
        );
      } else if (variant === "refrigerator") {
        // Two-door modern stainless refrigerator
        addBox(1.06, 1.56, 0.62, 0, 0.02, 0, "#dce6ea", 0.55, 0.26);
        // Door horizontal split seam (freezer top / fridge bottom)
        addBox(1.08, 0.035, 0.05, 0, 0.22, 0.31, "#102a43", 0.3, 0.4);
        // Recessed metallic vertical handles
        addBox(0.045, 0.34, 0.05, -0.38, 0.46, 0.33, "#1f8a8a", 0.65, 0.25);
        addBox(0.045, 0.54, 0.05, -0.38, -0.22, 0.33, "#1f8a8a", 0.65, 0.25);
        // Dispenser / digital panel
        addBox(0.28, 0.34, 0.03, 0.12, -0.08, 0.31, "#102a43", 0.3, 0.3);
        addBox(0.18, 0.05, 0.02, 0.12, 0.04, 0.33, powered ? "#2dd4bf" : "#445a64", 0.2, 0.3, powered ? "#2dd4bf" : undefined, powered ? 0.6 : 0);
      } else if (variant === "tv") {
        // Ultra-slim frameless OLED Smart TV on V-stand
        addBox(1.66, 0.98, 0.09, 0, 0.18, 0, "#102a43", 0.45, 0.25);
        addBox(
          1.56,
          0.88,
          0.02,
          0,
          0.18,
          0.05,
          powered ? "#185d6b" : "#0b1a29",
          0.3,
          0.14,
          powered ? "#1f8a8a" : undefined,
          powered ? 0.45 : 0,
        );
        // Gold status LED + V-stand
        addBox(0.12, 0.24, 0.08, 0, -0.4, 0, "#5e7480", 0.75, 0.25);
        addBox(0.84, 0.06, 0.34, 0, -0.54, 0.02, "#1c364d", 0.65, 0.3);
      } else if (variant === "pump") {
        // Centrifugal booster water pump with finned Aeternova Teal motor + cast volute head
        addBox(1.2, 0.12, 0.5, 0, -0.54, 0, "#102a43", 0.55, 0.4);
        // Finned TEFC Teal motor cylinder
        addCyl(0.36, 0.36, 0.88, -0.18, -0.1, 0, "#1f8a8a", "x", 0.52, 0.32, 24);
        for (let f = 0; f < 5; f++) {
          addBox(0.76, 0.03, 0.76, -0.18, -0.34 + f * 0.12, 0, "#146666", 0.6, 0.35);
        }
        // Cast-iron volute head + top brass discharge port
        addCyl(0.42, 0.42, 0.28, 0.42, -0.06, 0, "#243b4a", "x", 0.6, 0.4, 24);
        addCyl(0.11, 0.11, 0.38, 0.42, 0.36, 0, "#d4a238", "y", 0.85, 0.22);
        // Top electrical junction box on motor
        addBox(0.32, 0.18, 0.28, -0.22, 0.3, 0, "#102a43", 0.3, 0.4);
      } else if (variant === "washing") {
        // Front-load washing machine
        addBox(1.26, 1.44, 0.64, 0, 0.02, 0, "#eef4f6", 0.15, 0.34);
        addBox(1.26, 0.26, 0.04, 0, 0.54, 0.32, "#102a43", 0.25, 0.35);
        // Program dial + LED
        addCyl(0.08, 0.08, 0.06, 0, 0.54, 0.35, "#f4b942", "z", 0.5, 0.3);
        // Circular porthole drum door
        addCyl(0.4, 0.4, 0.08, 0, -0.1, 0.32, "#9bb0ba", "z", 0.75, 0.22);
        addCyl(0.31, 0.31, 0.1, 0, -0.1, 0.33, powered ? "#175e66" : "#102a43", "z", 0.35, 0.15);
      } else if (variant === "microwave") {
        // Countertop microwave oven
        addBox(1.58, 0.96, 0.64, 0, 0.04, 0, "#21394d", 0.4, 0.32);
        addBox(0.98, 0.68, 0.04, -0.18, 0.04, 0.33, powered ? "#284c5c" : "#0b1a29", 0.3, 0.18, powered ? "#f4b942" : undefined, powered ? 0.25 : 0);
        addBox(0.34, 0.68, 0.04, 0.54, 0.04, 0.33, "#102a43", 0.3, 0.35);
        addBox(0.24, 0.12, 0.02, 0.54, 0.24, 0.35, powered ? "#2dd4bf" : "#3a5059", 0.2, 0.3, powered ? "#2dd4bf" : undefined, powered ? 0.6 : 0);
      } else if (variant === "cooker") {
        // Digital rice cooker / induction appliance
        addCyl(0.56, 0.52, 0.86, 0, -0.06, 0, "#e6eff2", "y", 0.45, 0.28, 28);
        addCyl(0.57, 0.57, 0.18, 0, 0.42, 0, "#102a43", "y", 0.35, 0.32, 28);
        addBox(0.42, 0.26, 0.06, 0, -0.08, 0.5, "#102a43", 0.3, 0.35);
        addBox(0.24, 0.08, 0.03, 0, -0.04, 0.53, powered ? "#f4b942" : "#3b525e", 0.2, 0.3, powered ? "#f4b942" : undefined, powered ? 0.7 : 0);
      } else if (variant === "computer") {
        // Desktop monitor + workstation base
        addBox(1.52, 0.96, 0.08, 0, 0.22, 0, "#102a43", 0.4, 0.28);
        addBox(1.42, 0.84, 0.02, 0, 0.22, 0.05, powered ? "#175e66" : "#0b1a29", 0.25, 0.16, powered ? "#1f8a8a" : undefined, powered ? 0.45 : 0);
        addBox(0.18, 0.34, 0.08, 0, -0.38, -0.02, "#9bb0ba", 0.78, 0.24);
        addBox(0.68, 0.06, 0.36, 0, -0.56, 0.02, "#bcccd2", 0.78, 0.24);
      } else if (variant === "router") {
        // Dual-antenna WiFi router in Deep Navy + Teal LEDs
        addBox(1.32, 0.26, 0.62, 0, -0.22, 0, "#102a43", 0.32, 0.35);
        for (const ax of [-0.46, 0.46]) {
          const ant = addCyl(0.032, 0.038, 0.88, ax, 0.28, -0.18, "#1e3a54", "y", 0.35, 0.4);
          ant.rotation.z = ax < 0 ? 0.18 : -0.18;
        }
        for (let l = 0; l < 4; l++) {
          addCyl(0.022, 0.022, 0.02, -0.3 + l * 0.2, -0.22, 0.32, powered ? "#2dd4bf" : "#3b525e", "z", 0.2, 0.3, 12, powered ? "#2dd4bf" : undefined, powered ? 0.8 : 0);
        }
      } else {
        // Sleek smart electrical load housing
        addBox(d.width, d.height * 0.84, d.depth, 0, 0.02, 0, d.color, 0.2, 0.35);
        addBox(d.width * 0.84, d.height * 0.42, 0.04, 0, 0.16, front + 0.02, "#102a43", 0.35, 0.28);
        addBox(d.width * 0.68, 0.06, 0.03, 0, -0.2, front + 0.03, "#1f8a8a", 0.3, 0.32);
        addCyl(0.055, 0.055, 0.03, d.width * 0.3, -0.38, front + 0.03, powered ? "#2dd4bf" : "#5e7480", "z", 0.25, 0.3, 16, powered ? "#2dd4bf" : undefined, powered ? 0.75 : 0);
      }

      // Recessed AC 3-pin inlet shroud at the bottom of every appliance
      addBox(0.68, 0.18, 0.16, 0, -d.height * 0.47, front * 0.72, "#102a43", 0.3, 0.45);
    }
  }

  // Render real physical 3D connector hardware at EVERY port's exact world coordinate!
  for (const port of assetPorts(node)) {
    const px = port.world.x;
    const py = port.world.y;
    const pz = port.world.z;
    const ringColor = conductorHex(port);
    const verticalDir = port.position === "top" ? 1 : -1;

    if (port.connector === "mc4") {
      // Weatherproof MC4 solar connector barrel + colored polarity ring + metallic brass pin bore
      addCyl(0.052, 0.058, 0.13, px, py - verticalDir * 0.02, pz - 0.02, "#1a2530", "y", 0.3, 0.45, 16);
      addCyl(0.058, 0.058, 0.035, px, py, pz - 0.02, ringColor, "y", 0.2, 0.38, 16);
      addCyl(0.032, 0.032, 0.05, px, py, pz + 0.025, "#d4a238", "z", 0.88, 0.2, 16);
    } else if (port.connector === "lug") {
      // Heavy-duty M8 Copper/Brass terminal post + hex nut + color polarity boot collar
      addCyl(0.072, 0.078, 0.07, px, py - verticalDir * 0.04, pz, ringColor, "y", 0.22, 0.4, 16);
      addCyl(0.048, 0.048, 0.1, px, py + verticalDir * 0.01, pz, "#d4a238", "y", 0.88, 0.18, 6);
      addCyl(0.034, 0.034, 0.04, px, py, pz + 0.03, "#e6c36e", "z", 0.9, 0.18, 14);
    } else if (port.connector === "plug") {
      // Recessed IEC/Schuko AC brass prong with colored indicator collar
      addCyl(0.048, 0.048, 0.04, px, py, pz - 0.01, ringColor, "z", 0.2, 0.4, 16);
      addCyl(0.028, 0.028, 0.06, px, py, pz + 0.015, "#e0b34c", "z", 0.9, 0.18, 14);
    } else {
      // Industrial DIN shrouded screw terminal cage + slotted brass screw head
      addBox(0.1, 0.1, 0.06, px, py, pz - 0.02, "#163547", 0.25, 0.45);
      addCyl(0.044, 0.044, 0.035, px, py, pz + 0.008, ringColor, "z", 0.25, 0.38, 16);
      addCyl(0.03, 0.03, 0.035, px, py, pz + 0.022, "#d8b04c", "z", 0.88, 0.2, 16);
      addBox(0.042, 0.009, 0.012, px, py, pz + 0.042, "#1c2b36", 0.3, 0.5);
    }
  }

  return group;
}

export function disposeAsset(group: THREE.Group) {
  group.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((m) => m.dispose());
    }
  });
}
