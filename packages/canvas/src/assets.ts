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
    depth: 0.12,
    color: "#214773",
    shape: "panel",
  },
  solar_array: {
    width: 1.9,
    height: 1.84,
    depth: 0.14,
    color: "#214773",
    shape: "panel",
  },
  battery: {
    width: 1.12,
    height: 1.72,
    depth: 0.54,
    color: "#1b3a5c",
    shape: "battery",
  },
  battery_bank: {
    width: 1.56,
    height: 1.82,
    depth: 0.62,
    color: "#183352",
    shape: "battery",
  },
  hybrid_inverter: {
    width: 1.62,
    height: 1.72,
    depth: 0.46,
    color: "#f4efe4",
    shape: "inverter",
  },
  grid_inverter: {
    width: 1.54,
    height: 1.68,
    depth: 0.44,
    color: "#efe9dc",
    shape: "inverter",
  },
  dc_controller: {
    width: 1.4,
    height: 1.38,
    depth: 0.4,
    color: "#1f9b98",
    shape: "controller",
  },
  grid: {
    width: 0.94,
    height: 1.9,
    depth: 0.38,
    color: "#cad5dc",
    shape: "grid",
  },
  meter: {
    width: 1.18,
    height: 1.54,
    depth: 0.46,
    color: "#f4efe4",
    shape: "meter",
  },
  dc_bus: {
    width: 1.86,
    height: 0.76,
    depth: 0.38,
    color: "#1c3654",
    shape: "bus",
  },
  ac_bus: {
    width: 1.86,
    height: 0.76,
    depth: 0.38,
    color: "#1e4b59",
    shape: "bus",
  },
  breaker: {
    width: 0.92,
    height: 1.58,
    depth: 0.46,
    color: "#f4efe4",
    shape: "breaker",
  },
  fuse: {
    width: 0.76,
    height: 1.5,
    depth: 0.4,
    color: "#f2ede2",
    shape: "fuse",
  },
  cable: {
    width: 1.68,
    height: 0.7,
    depth: 0.32,
    color: "#223f5c",
    shape: "cable",
  },
  switch: {
    width: 1.06,
    height: 1.4,
    depth: 0.44,
    color: "#f3eee3",
    shape: "switch",
  },
  appliance: {
    width: 1.34,
    height: 1.54,
    depth: 0.54,
    color: "#f4efe4",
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

const INK_COLOR = "#18213d";

/** Shared 4-band cel-shading gradient map — bright, clean technical-illustration steps. */
let sharedToonGradient: THREE.DataTexture | null = null;
function getToonGradient() {
  if (!sharedToonGradient) {
    const steps = new Uint8Array([
      166, 166, 166, 255,
      208, 208, 208, 255,
      238, 238, 238, 255,
      255, 255, 255, 255,
    ]);
    const tex = new THREE.DataTexture(steps, 4, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    sharedToonGradient = tex;
  }
  return sharedToonGradient;
}

function conductorHex(port: Port) {
  if (port.conductor === "ground") return "#23a85c";
  if (port.domain === "ac") {
    return port.conductor === "negative" ? "#2c6ee6" : "#e59a24";
  }
  return port.conductor === "negative" ? "#263449" : "#e04646";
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
  if (
    kind === "refrigerator" ||
    name.includes("fridge") ||
    name.includes("kulkas")
  )
    return "refrigerator";
  if (kind === "tv" || name.includes("tv")) return "tv";
  if (kind === "pump" || name.includes("pump") || name.includes("pompa"))
    return "pump";
  if (name.includes("wash") || name.includes("cuci")) return "washing";
  if (name.includes("microwave")) return "microwave";
  if (
    name.includes("rice") ||
    name.includes("stove") ||
    name.includes("cooker")
  )
    return "cooker";
  if (
    name.includes("computer") ||
    name.includes("pc") ||
    name.includes("laptop")
  )
    return "computer";
  if (name.includes("router") || name.includes("wifi")) return "router";
  return "generic";
}

/** Browser-safe silkscreen canvas texture generator for crisp hardware markings. */
function makeSilkscreenTexture(
  widthPx: number,
  heightPx: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, widthPx, heightPx);
  draw(ctx, widthPx, heightPx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createDeviceAsset(node: ProjectNode, powered: boolean) {
  const d = assetRegistry[node.type];
  const group =
    customFactories.get(node.type)?.(node, powered, d) ?? new THREE.Group();

  const gradientMap = getToonGradient();

  const toon = (color: string, emissive?: string, emissiveIntensity = 0) =>
    new THREE.MeshToonMaterial({
      color,
      gradientMap,
      ...(emissive ? { emissive, emissiveIntensity } : {}),
    });

  const inkLine = (opacity = 0.92) =>
    new THREE.LineBasicMaterial({
      color: INK_COLOR,
      transparent: opacity < 1,
      opacity,
    });

  const inkHull = () =>
    new THREE.MeshBasicMaterial({
      color: INK_COLOR,
      side: THREE.BackSide,
    });

  const attachEdges = (
    mesh: THREE.Mesh,
    geometry: THREE.BufferGeometry,
    threshold = 24,
    opacity = 0.92,
  ) => {
    const edges = new THREE.EdgesGeometry(geometry, threshold);
    const lines = new THREE.LineSegments(edges, inkLine(opacity));
    lines.renderOrder = 2;
    mesh.add(lines);
  };

  const attachHull = (
    mesh: THREE.Mesh,
    geometry: THREE.BufferGeometry,
    sx = 1.07,
    sy = 1.05,
    sz = 1.07,
  ) => {
    const hull = new THREE.Mesh(geometry.clone(), inkHull());
    hull.scale.set(sx, sy, sz);
    mesh.add(hull);
  };

  const addBox = (
    w: number,
    h: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    color: string,
    opts?: {
      outline?: boolean;
      emissive?: string;
      emissiveIntensity?: number;
      outlineOpacity?: number;
    },
  ) => {
    const geo = new THREE.BoxGeometry(w, h, depth);
    const mesh = new THREE.Mesh(
      geo,
      toon(color, opts?.emissive, opts?.emissiveIntensity ?? 0),
    );
    mesh.position.set(x, y, z);
    if (opts?.outline !== false) {
      attachEdges(mesh, geo, 24, opts?.outlineOpacity ?? 0.92);
    }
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
    opts?: {
      segs?: number;
      outline?: boolean;
      hull?: boolean;
      emissive?: string;
      emissiveIntensity?: number;
    },
  ) => {
    const segs = opts?.segs ?? 22;
    const geo = new THREE.CylinderGeometry(rt, rb, h, segs);
    const mesh = new THREE.Mesh(
      geo,
      toon(color, opts?.emissive, opts?.emissiveIntensity ?? 0),
    );
    if (axis === "z") mesh.rotation.x = Math.PI / 2;
    else if (axis === "x") mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x, y, z);
    if (opts?.outline !== false) {
      attachEdges(mesh, geo, 30, 0.9);
    }
    if (opts?.hull !== false) {
      attachHull(mesh, geo, 1.08, 1.03, 1.08);
    }
    group.add(mesh);
    return mesh;
  };

  const addDecal = (
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    widthPx: number,
    heightPx: number,
    draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void,
  ) => {
    const map = makeSilkscreenTexture(widthPx, heightPx, draw);
    if (!map) return null;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    mesh.position.set(x, y, z);
    mesh.renderOrder = 3;
    group.add(mesh);
    return mesh;
  };

  // Directional soft drafting-paper cast shadow beneath each 3D component
  const shadowGeo = new THREE.PlaneGeometry(
    Math.max(d.width, 0.92) * 1.08,
    Math.max(d.depth, 0.56) * 1.45,
  );
  const shadow = new THREE.Mesh(
    shadowGeo,
    new THREE.MeshBasicMaterial({
      color: INK_COLOR,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.08, -d.height * 0.57, -0.06);
  group.add(shadow);

  if (!customFactories.has(node.type)) {
    const front = d.depth / 2;

    if (d.shape === "panel") {
      // Cel-shaded monocrystalline PV module / twin array with crisp aluminum frame & silkscreen
      const isArray = node.type === "solar_array";
      const cols = isArray ? 2 : 1;
      const panelW = isArray ? d.width / 2 - 0.04 : d.width;
      const panelH = d.height - 0.14;

      // Rear mounting aluminum rails
      for (const ry of [-panelH * 0.3, panelH * 0.3]) {
        addBox(d.width * 0.94, 0.08, 0.09, 0, ry + 0.04, -0.09, "#b9c9d4");
      }

      for (let c = 0; c < cols; c++) {
        const cx = isArray
          ? c === 0
            ? -panelW / 2 - 0.03
            : panelW / 2 + 0.03
          : 0;
        // Main anodized aluminum chassis
        addBox(panelW, panelH, d.depth, cx, 0.04, 0, "#d7e2e8");
        // White backsheet inset
        addBox(
          panelW - 0.1,
          panelH - 0.1,
          0.02,
          cx,
          0.04,
          front + 0.004,
          "#f7f4ec",
          { outlineOpacity: 0.7 },
        );

        // Crisp cel-shaded monocrystalline silicon cells with dark navy seams
        const cellCols = isArray ? 3 : 4;
        const cellRows = 6;
        const cw = (panelW - 0.14) / cellCols;
        const ch = (panelH - 0.14) / cellRows;
        for (let ix = 0; ix < cellCols; ix++) {
          for (let iy = 0; iy < cellRows; iy++) {
            const cellX = cx - (panelW - 0.14) / 2 + (ix + 0.5) * cw;
            const cellY = 0.04 - (panelH - 0.14) / 2 + (iy + 0.5) * ch;
            const tone =
              (ix + iy) % 2 === 0
                ? powered
                  ? "#23538a"
                  : "#1d416b"
                : powered
                  ? "#2d65a3"
                  : "#244e7d";
            addBox(
              cw - 0.028,
              ch - 0.028,
              0.018,
              cellX,
              cellY,
              front + 0.014,
              tone,
              { outlineOpacity: 0.85 },
            );
          }
          // Silver busbar ribbon
          const ribX = cx - (panelW - 0.14) / 2 + (ix + 0.5) * cw;
          addBox(
            0.012,
            panelH - 0.16,
            0.022,
            ribX,
            0.04,
            front + 0.016,
            "#e8eff4",
            { outline: false },
          );
        }

        // Raised perimeter anodized aluminum frame rails with crisp ink outline
        const frameT = 0.055;
        for (const sx of [-1, 1])
          addBox(
            frameT,
            panelH + 0.02,
            d.depth + 0.035,
            cx + sx * (panelW / 2 - 0.01),
            0.04,
            0.008,
            "#d7e2e8",
          );
        for (const sy of [-1, 1])
          addBox(
            panelW + 0.03,
            frameT,
            d.depth + 0.035,
            cx,
            0.04 + sy * (panelH / 2 - 0.01),
            0.008,
            "#d7e2e8",
          );
      }

      // Bottom IP68 junction box + crisp silkscreen spec badge
      addBox(0.76, 0.24, 0.14, 0, -d.height * 0.43, front + 0.02, "#1c3352");
      addBox(
        0.34,
        0.05,
        0.02,
        0,
        -d.height * 0.43 + 0.055,
        front + 0.095,
        "#1f9b98",
        { outline: false },
      );
      addDecal(0.72, 0.2, 0, -d.height * 0.43, front + 0.1, 256, 72, (ctx, w, h) => {
        ctx.fillStyle = "#f4efe4";
        ctx.font = "bold 20px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const rating = Number(node.data.ratedPowerW || 550);
        ctx.fillText(
          isArray ? `PV ARRAY · ${rating}W` : `MONO PV · ${rating}W`,
          w / 2,
          h * 0.64,
        );
      });
    } else if (d.shape === "inverter") {
      // Cel-shaded Hybrid / Grid-Tied Inverter in Warm Cream + Deep Navy + Aeternova Teal
      const isHybrid = node.type === "hybrid_inverter";
      // Rear extruded aluminum heatsink fins
      for (let i = 0; i < 8; i++) {
        const fx = -d.width * 0.43 + (i * d.width * 0.86) / 7;
        addBox(0.055, d.height * 0.86, 0.14, fx, 0.03, -d.depth / 2 - 0.04, "#9cb0bd");
      }
      // Main powder-coated cream chassis
      addBox(d.width, d.height * 0.88, d.depth, 0, 0.06, 0, d.color);
      // Signature Aeternova Teal top bezel cap
      addBox(d.width + 0.02, 0.12, d.depth + 0.02, 0, d.height * 0.46, 0, "#1f9b98");
      // Recessed deep navy OLED instrument cluster
      addBox(d.width * 0.72, d.height * 0.36, 0.05, 0, 0.2, front + 0.02, "#182d4a");
      // Active cel-lit OLED panel
      addBox(
        d.width * 0.54,
        d.height * 0.2,
        0.02,
        0,
        0.24,
        front + 0.048,
        powered ? "#24b5ac" : "#2b4559",
        {
          emissive: powered ? "#24b5ac" : undefined,
          emissiveIntensity: powered ? 0.35 : 0,
        },
      );
      // Illustrated silkscreen readout on OLED + brand silkscreen on body
      addDecal(
        d.width * 0.66,
        d.height * 0.34,
        0,
        0.2,
        front + 0.065,
        280,
        150,
        (ctx, w, h) => {
          ctx.fillStyle = powered ? "#0d2236" : "#8fb0bf";
          ctx.font = "bold 24px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(powered ? "230V · 50Hz" : "STANDBY", w / 2, h * 0.36);
          ctx.font = "bold 14px ui-monospace, monospace";
          ctx.fillStyle = "#f4efe4";
          ctx.fillText(
            isHybrid ? "HYBRID INVERTER" : "GRID INVERTER",
            w / 2,
            h * 0.84,
          );
        },
      );
      // Solar Gold / Teal telemetry LED indicators
      addCyl(0.03, 0.03, 0.024, -0.22, 0.05, front + 0.052, powered ? "#f4b942" : "#5a7182", "z", {
        segs: 14,
        hull: false,
        emissive: powered ? "#f4b942" : undefined,
        emissiveIntensity: powered ? 0.5 : 0,
      });
      addCyl(0.03, 0.03, 0.024, 0, 0.05, front + 0.052, powered ? "#2dd4bf" : "#5a7182", "z", {
        segs: 14,
        hull: false,
        emissive: powered ? "#2dd4bf" : undefined,
        emissiveIntensity: powered ? 0.5 : 0,
      });
      addCyl(0.03, 0.03, 0.024, 0.22, 0.05, front + 0.052, isHybrid ? "#52c7a3" : "#78909e", "z", {
        segs: 14,
        hull: false,
      });
      // Side rotary DC isolator knob (left edge — Arduino/hardware tactile detail!)
      addCyl(0.1, 0.1, 0.1, -d.width / 2 - 0.02, -0.05, 0.04, "#182d4a", "x");
      addBox(0.07, 0.16, 0.05, -d.width / 2 - 0.07, -0.05, 0.04, "#e04646");
      // Lower crisp ventilation louver slots
      for (let i = 0; i < 4; i++) {
        addBox(d.width * 0.72, 0.032, 0.02, 0, -0.2 - i * 0.068, front + 0.01, "#b4c3cc");
      }
      // Bottom shrouded metallic terminal manifold bar
      addBox(d.width * 0.96, 0.24, d.depth * 0.88, 0, -d.height * 0.42, 0.02, "#1b3352");
      addDecal(
        d.width * 0.92,
        0.16,
        0,
        -d.height * 0.42,
        front * 0.92 + 0.04,
        320,
        56,
        (ctx, w, h) => {
          ctx.fillStyle = "#f4efe4";
          ctx.font = "bold 18px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(
            isHybrid ? "PV IN   BAT   AC OUT   GRID" : "PV IN       AC OUT       GRID",
            w / 2,
            h / 2,
          );
        },
      );
      // Corner stainless mounting screws
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          addCyl(
            0.032,
            0.032,
            0.025,
            sx * d.width * 0.43,
            0.06 + sy * d.height * 0.36,
            front + 0.015,
            "#c8d6de",
            "z",
            { segs: 12, hull: false },
          );
        }
      }
    } else if (d.shape === "controller") {
      // Cel-shaded anodized Aeternova Teal MPPT Charge Controller
      for (let i = 0; i < 7; i++) {
        const fx = -d.width * 0.42 + (i * d.width * 0.84) / 6;
        addBox(0.06, d.height * 0.9, 0.12, fx, 0, -d.depth / 2 - 0.02, "#15304d");
      }
      addBox(d.width, d.height * 0.84, d.depth, 0, 0, 0, "#1f9b98");
      // Deep Navy LCD bezel
      addBox(d.width * 0.78, d.height * 0.48, 0.05, 0, 0.08, front + 0.02, "#182d4a");
      // Solar Gold cel LCD screen
      addBox(
        d.width * 0.58,
        d.height * 0.25,
        0.02,
        0,
        0.14,
        front + 0.048,
        powered ? "#f4b942" : "#4a6470",
        {
          emissive: powered ? "#f4b942" : undefined,
          emissiveIntensity: powered ? 0.3 : 0,
        },
      );
      addDecal(
        d.width * 0.72,
        d.height * 0.44,
        0,
        0.08,
        front + 0.065,
        256,
        160,
        (ctx, w, h) => {
          ctx.fillStyle = "#18213d";
          ctx.font = "bold 24px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(powered ? "MPPT 54.2V" : "MPPT IDLE", w / 2, h * 0.32);
          ctx.fillStyle = "#f4efe4";
          ctx.font = "bold 16px ui-monospace, monospace";
          ctx.fillText("SOLAR MPPT 60A", w / 2, h * 0.86);
        },
      );
      // Tactile tactile buttons under screen
      addCyl(0.044, 0.044, 0.03, -0.18, -0.09, front + 0.048, "#f4efe4", "z", {
        segs: 14,
        hull: false,
      });
      addCyl(0.044, 0.044, 0.03, 0.18, -0.09, front + 0.048, "#f4efe4", "z", {
        segs: 14,
        hull: false,
      });
      // Top & bottom shrouded terminal rails
      addBox(d.width * 0.88, 0.16, d.depth * 0.84, 0, d.height * 0.43, 0.02, "#182d4a");
      addBox(d.width * 0.88, 0.16, d.depth * 0.84, 0, -d.height * 0.43, 0.02, "#182d4a");
    } else if (d.shape === "battery") {
      // Cel-shaded LiFePO4 wall pack or stacked rack Battery Bank with bold outlines & silkscreen
      const isBank = node.type === "battery_bank";
      if (isBank) {
        addBox(d.width + 0.06, 0.1, d.depth + 0.08, 0, -d.height * 0.46, 0, "#14263d");
        for (const my of [-0.36, 0.34]) {
          addBox(d.width, 0.62, d.depth, 0, my, 0, "#1b3a5c");
          addBox(d.width * 0.92, 0.48, 0.03, 0, my, front + 0.018, "#254d75");
          // Aeternova Teal header band
          addBox(d.width * 0.94, 0.06, 0.04, 0, my + 0.21, front + 0.025, "#1f9b98");
          // 5-segment SOC LED bar
          for (let s = 0; s < 5; s++) {
            const lit = powered && s < 4;
            addBox(
              0.09,
              0.055,
              0.022,
              -0.28 + s * 0.14,
              my + 0.04,
              front + 0.04,
              lit ? (s === 0 ? "#f4b942" : "#34d3c5") : "#324f66",
              {
                emissive: lit ? (s === 0 ? "#f4b942" : "#34d3c5") : undefined,
                emissiveIntensity: lit ? 0.4 : 0,
              },
            );
          }
          addDecal(d.width * 0.82, 0.16, 0, my - 0.13, front + 0.042, 256, 64, (ctx, w, h) => {
            ctx.fillStyle = "#f4efe4";
            ctx.font = "bold 20px ui-monospace, monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("LiFePO4 48V BANK", w / 2, h / 2);
          });
          for (const sx of [-1, 1]) {
            addBox(0.06, 0.26, 0.07, sx * (d.width * 0.43), my, front + 0.04, "#cbd8e0");
          }
        }
        // Heavy copper parallel bridge bus on left
        addBox(0.08, 0.78, 0.08, -d.width * 0.45, 0, 0.14, "#d97c43");
      } else {
        addBox(d.width, d.height * 0.88, d.depth, 0, -0.04, 0, "#1b3a5c");
        addBox(d.width + 0.05, 0.18, d.depth + 0.05, 0, d.height * 0.41, 0, "#27517a");
        addBox(d.width * 0.84, d.height * 0.62, 0.03, 0, -0.06, front + 0.015, "#244b73");
        addBox(d.width * 0.86, 0.08, 0.04, 0, 0.36, front + 0.022, "#1f9b98");
        for (let s = 0; s < 5; s++) {
          const lit = powered && s < 4;
          addBox(
            0.1,
            0.06,
            0.022,
            -0.26 + s * 0.13,
            0.14,
            front + 0.038,
            lit ? (s === 0 ? "#f4b942" : "#34d3c5") : "#324f66",
            {
              emissive: lit ? (s === 0 ? "#f4b942" : "#34d3c5") : undefined,
              emissiveIntensity: lit ? 0.4 : 0,
            },
          );
        }
        addBox(d.width * 0.56, 0.24, 0.025, 0, -0.22, front + 0.032, "#142740");
        addBox(0.18, 0.09, 0.045, 0, -0.22, front + 0.048, "#f4b942");
        addDecal(d.width * 0.8, 0.22, 0, -0.46, front + 0.038, 256, 72, (ctx, w, h) => {
          ctx.fillStyle = "#f4efe4";
          ctx.font = "bold 22px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("LiFePO4 48V", w / 2, h / 2);
        });
      }
    } else if (d.shape === "meter") {
      // Cel-shaded DIN-rail Bi-Directional Smart Energy Meter
      addBox(d.width, d.height * 0.86, d.depth, 0, 0, 0, d.color);
      addBox(d.width + 0.02, 0.2, d.depth * 0.92, 0, d.height * 0.32, 0.02, "#1f9b98");
      addBox(d.width * 0.78, 0.46, 0.04, 0, 0.04, front + 0.02, "#182d4a");
      addBox(
        d.width * 0.64,
        0.28,
        0.02,
        0,
        0.06,
        front + 0.042,
        powered ? "#7ee6d8" : "#708a94",
        {
          emissive: powered ? "#39bfb9" : undefined,
          emissiveIntensity: powered ? 0.28 : 0,
        },
      );
      addDecal(d.width * 0.74, 0.42, 0, 0.04, front + 0.058, 240, 136, (ctx, w, h) => {
        ctx.fillStyle = "#18213d";
        ctx.font = "bold 24px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(powered ? "0428.6 kWh" : "0000.0 kWh", w / 2, h * 0.4);
        ctx.fillStyle = "#f4efe4";
        ctx.font = "bold 14px ui-monospace, monospace";
        ctx.fillText("SMART METER", w / 2, h * 0.86);
      });
      addCyl(0.034, 0.034, 0.025, -0.22, -0.25, front + 0.028, powered ? "#f4b942" : "#7a8d96", "z", {
        segs: 14,
        hull: false,
      });
      addCyl(0.046, 0.046, 0.025, 0.22, -0.25, front + 0.028, "#182d4a", "z", {
        segs: 14,
        hull: false,
      });
      addBox(d.width * 0.94, 0.16, d.depth * 0.84, 0, d.height * 0.43, 0.02, "#d8d1c2");
      addBox(d.width * 0.94, 0.16, d.depth * 0.84, 0, -d.height * 0.43, 0.02, "#d8d1c2");
    } else if (d.shape === "breaker") {
      // Cel-shaded 2-Pole DIN-Rail Miniature Circuit Breaker (MCB)
      const closed = node.data.closed !== false;
      addBox(d.width, d.height * 0.88, d.depth * 0.78, 0, 0, -0.04, "#ebe5d8");
      addBox(d.width, d.height * 0.46, d.depth * 0.38, 0, 0, front - 0.03, "#f7f3ea");
      addBox(0.024, d.height * 0.88, d.depth + 0.015, 0, 0, 0, "#9ab0b8", { outline: false });
      addBox(d.width * 0.74, 0.36, 0.05, 0, -0.02, front + 0.05, "#1b3352");
      addBox(
        d.width * 0.48,
        0.1,
        0.025,
        0,
        0.26,
        front + 0.058,
        closed ? "#1f9b98" : "#e04646",
      );
      const lever = addBox(
        d.width * 0.66,
        0.14,
        0.22,
        0,
        closed ? 0.07 : -0.1,
        front + 0.13,
        closed ? "#182d4a" : "#cf3d38",
      );
      lever.rotation.x = closed ? -0.45 : 0.45;
      addBox(d.width * 0.72, 0.07, 0.02, 0, -0.32, front + 0.02, "#1f9b98");
      addDecal(d.width * 0.84, 0.22, 0, 0.46, front - 0.01, 200, 56, (ctx, w, h) => {
        ctx.fillStyle = "#18213d";
        ctx.font = "bold 24px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(closed ? "MCB · ON" : "MCB · OFF", w / 2, h / 2);
      });
    } else if (d.shape === "fuse") {
      // Cel-shaded DIN-Rail 10x38mm Cylindrical Fuse Holder
      addBox(d.width, d.height * 0.88, d.depth, 0, 0, 0, d.color);
      addBox(d.width * 0.76, d.height * 0.48, 0.08, 0, 0, front + 0.03, "#182d4a");
      addCyl(0.115, 0.115, 0.44, 0, 0, front + 0.08, "#f7efe0", "y");
      addCyl(0.122, 0.122, 0.12, 0, 0.18, front + 0.08, "#e5b94c", "y");
      addCyl(0.122, 0.122, 0.12, 0, -0.18, front + 0.08, "#e5b94c", "y");
      addCyl(0.036, 0.036, 0.025, 0, 0.35, front + 0.04, powered ? "#f4b942" : "#788c96", "z", {
        segs: 14,
        hull: false,
      });
    } else if (d.shape === "switch") {
      // Cel-shaded Weatherproof Rotary Isolator Switch (echoing the #knob tactile dial!)
      const closed = node.data.closed !== false;
      addBox(d.width, d.height * 0.84, d.depth, 0, 0, 0, d.color);
      // Signature Solar Gold safety escutcheon plate
      addBox(d.width * 0.68, d.width * 0.68, 0.045, 0, 0, front + 0.024, "#f4b942");
      // Circular rotary collar with crisp ink hull
      addCyl(0.24, 0.26, 0.08, 0, 0, front + 0.06, "#182d4a", "z");
      // Tactile rotary handle bar — vertical when ON, horizontal when OFF
      const knob = addBox(
        0.11,
        0.42,
        0.11,
        0,
        0,
        front + 0.12,
        closed ? "#1f9b98" : "#e04646",
      );
      knob.rotation.z = closed ? 0 : Math.PI / 2;
      addDecal(d.width * 0.84, 0.18, 0, 0.47, front + 0.01, 200, 48, (ctx, w, h) => {
        ctx.fillStyle = "#18213d";
        ctx.font = "bold 20px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(closed ? "ISOLATOR · I" : "ISOLATOR · O", w / 2, h / 2);
      });
    } else if (d.shape === "bus") {
      // Cel-shaded Copper DC Busbar / Teal AC Distribution Block with Hex Studs
      const isDc = node.type === "dc_bus";
      addBox(d.width, d.height * 0.82, d.depth * 0.74, 0, 0, -0.04, isDc ? "#1b3654" : "#1e4b59");
      addBox(d.width * 0.84, 0.25, 0.12, 0, 0, front * 0.36, isDc ? "#d97c43" : "#d0dbe2");
      for (let i = 0; i < 5; i++) {
        const bx = -d.width * 0.34 + (i * d.width * 0.68) / 4;
        addCyl(0.058, 0.058, 0.14, bx, 0, front + 0.01, "#eef3f6", "z", { segs: 6 });
      }
      addBox(d.width * 0.96, 0.06, d.depth, 0, d.height * 0.38, 0, isDc ? "#e04646" : "#1f9b98");
      addBox(d.width * 0.96, 0.06, d.depth, 0, -d.height * 0.38, 0, "#182d4a");
    } else if (d.shape === "cable") {
      // Cel-shaded IP68 Inline Junction Coupler
      addBox(d.width * 0.66, d.height * 0.78, d.depth, 0, 0, 0, "#1c3857");
      addBox(d.width * 0.56, 0.11, 0.04, 0, 0, front + 0.022, "#1f9b98");
      for (const sx of [-1, 1]) {
        addCyl(0.145, 0.145, 0.22, sx * (d.width * 0.4), 0, 0, "#315370", "x", { segs: 8 });
        addCyl(0.095, 0.115, 0.16, sx * (d.width * 0.5), 0, 0, "#182d4a", "x");
      }
    } else if (d.shape === "grid") {
      // Cel-shaded Indonesian PLN Utility Pole + kWh Smart Meter Box
      addCyl(0.095, 0.115, d.height * 0.96, 0, 0, -0.06, "#b4c3cc", "y");
      addBox(d.width * 1.5, 0.1, 0.12, 0, d.height * 0.36, -0.04, "#546f80");
      for (const ix of [-0.52, 0, 0.52]) {
        addCyl(0.07, 0.08, 0.18, ix, d.height * 0.46, -0.04, "#d98c57", "y", { segs: 16 });
      }
      addBox(d.width * 0.88, d.height * 0.5, d.depth, 0, -0.08, 0.07, "#f5f0e4");
      addBox(d.width * 0.9, 0.12, d.depth + 0.02, 0, 0.34, 0.07, "#f4b942");
      addBox(
        d.width * 0.64,
        0.22,
        0.03,
        0,
        0.1,
        front + 0.09,
        powered ? "#24b5ac" : "#4a6470",
        {
          emissive: powered ? "#24b5ac" : undefined,
          emissiveIntensity: powered ? 0.3 : 0,
        },
      );
      addBox(d.width * 0.58, 0.24, 0.025, 0, -0.2, front + 0.09, "#182d4a");
      addDecal(d.width * 0.82, 0.14, 0, 0.34, front + 0.09, 180, 40, (ctx, w, h) => {
        ctx.fillStyle = "#18213d";
        ctx.font = "bold 22px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("PLN GRID", w / 2, h / 2);
      });
    } else {
      // Cel-shaded ink-outlined distinct 3D appliances!
      const variant = applianceVariant(node);
      if (variant === "fan") {
        addCyl(0.46, 0.52, 0.11, 0, -0.68, 0, "#182d4a", "y");
        addCyl(0.06, 0.07, 0.82, 0, -0.25, -0.02, "#d0dce2", "y");
        addCyl(0.18, 0.16, 0.28, 0, 0.28, -0.1, "#224669", "z");
        const ringGeo = new THREE.TorusGeometry(0.56, 0.036, 12, 32);
        const ring = new THREE.Mesh(ringGeo, toon("#b8cad4"));
        ring.position.set(0, 0.28, 0.08);
        attachHull(ring, ringGeo, 1.05, 1.05, 1.3);
        group.add(ring);
        for (let i = 0; i < 5; i++) {
          const blade = addBox(
            0.16,
            0.44,
            0.03,
            Math.cos((i * 2 * Math.PI) / 5) * 0.24,
            0.28 + Math.sin((i * 2 * Math.PI) / 5) * 0.24,
            0.09,
            powered ? "#24b5ac" : "#7492a0",
          );
          blade.rotation.z = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        }
        addCyl(0.13, 0.13, 0.1, 0, 0.28, 0.13, "#f4b942", "z");
      } else if (variant === "lamp") {
        const bulbGeo = new THREE.SphereGeometry(0.5, 28, 22);
        const bulb = new THREE.Mesh(
          bulbGeo,
          toon(
            powered ? "#ffe484" : "#ebe6da",
            powered ? "#f4b942" : undefined,
            powered ? 0.45 : 0,
          ),
        );
        bulb.position.set(0, 0.28, 0);
        attachHull(bulb, bulbGeo, 1.055, 1.055, 1.055);
        group.add(bulb);
        addCyl(0.32, 0.22, 0.34, 0, -0.22, 0, "#f5f0e4", "y");
        addCyl(0.2, 0.18, 0.34, 0, -0.52, 0, "#c8d4dc", "y");
        for (let t = 0; t < 3; t++) {
          const threadGeo = new THREE.TorusGeometry(0.2, 0.02, 8, 22);
          const thread = new THREE.Mesh(threadGeo, toon("#e5b94c"));
          thread.rotation.x = Math.PI / 2;
          thread.position.set(0, -0.42 - t * 0.08, 0);
          attachHull(thread, threadGeo, 1.08, 1.08, 1.25);
          group.add(thread);
        }
      } else if (variant === "ac") {
        addBox(1.72, 0.66, 0.46, 0, 0.1, 0, "#f5f0e4");
        addBox(1.66, 0.07, 0.03, 0, 0.33, 0.24, "#1f9b98");
        addBox(1.52, 0.15, 0.05, 0, -0.1, 0.23, "#182d4a");
        const vane = addBox(1.48, 0.07, 0.04, 0, -0.15, 0.27, "#e8e2d5");
        vane.rotation.x = powered ? 0.55 : 0;
        addBox(
          0.3,
          0.12,
          0.024,
          0.5,
          0.12,
          0.24,
          powered ? "#2dd4bf" : "#4a6470",
          {
            emissive: powered ? "#2dd4bf" : undefined,
            emissiveIntensity: powered ? 0.35 : 0,
          },
        );
      } else if (variant === "refrigerator") {
        addBox(1.08, 1.56, 0.62, 0, 0.02, 0, "#e6ecef");
        addBox(1.1, 0.04, 0.05, 0, 0.22, 0.31, "#182d4a");
        addBox(0.055, 0.34, 0.06, -0.38, 0.46, 0.33, "#1f9b98");
        addBox(0.055, 0.54, 0.06, -0.38, -0.22, 0.33, "#1f9b98");
        addBox(0.3, 0.34, 0.03, 0.12, -0.08, 0.31, "#182d4a");
        addBox(
          0.2,
          0.06,
          0.022,
          0.12,
          0.04,
          0.33,
          powered ? "#2dd4bf" : "#4a6470",
        );
      } else if (variant === "tv") {
        addBox(1.66, 0.98, 0.1, 0, 0.18, 0, "#182d4a");
        addBox(
          1.56,
          0.88,
          0.024,
          0,
          0.18,
          0.056,
          powered ? "#248f96" : "#122338",
          {
            emissive: powered ? "#1f9b98" : undefined,
            emissiveIntensity: powered ? 0.3 : 0,
          },
        );
        addBox(0.14, 0.24, 0.09, 0, -0.4, 0, "#8399a6");
        addBox(0.84, 0.07, 0.36, 0, -0.54, 0.02, "#1f3d5e");
      } else if (variant === "pump") {
        addBox(1.22, 0.13, 0.52, 0, -0.54, 0, "#182d4a");
        addCyl(0.36, 0.36, 0.88, -0.18, -0.1, 0, "#1f9b98", "x");
        for (let f = 0; f < 4; f++) {
          addBox(0.76, 0.038, 0.76, -0.18, -0.3 + f * 0.14, 0, "#167878");
        }
        addCyl(0.42, 0.42, 0.28, 0.42, -0.06, 0, "#2f4e63", "x");
        addCyl(0.115, 0.115, 0.38, 0.42, 0.36, 0, "#e5b94c", "y");
        addBox(0.34, 0.2, 0.3, -0.22, 0.3, 0, "#182d4a");
      } else if (variant === "washing") {
        addBox(1.26, 1.44, 0.64, 0, 0.02, 0, "#f5f0e4");
        addBox(1.26, 0.28, 0.04, 0, 0.54, 0.32, "#182d4a");
        addCyl(0.085, 0.085, 0.065, 0, 0.54, 0.35, "#f4b942", "z");
        addCyl(0.4, 0.4, 0.08, 0, -0.1, 0.32, "#b5c6cf", "z");
        addCyl(
          0.31,
          0.31,
          0.1,
          0,
          -0.1,
          0.33,
          powered ? "#249099" : "#182d4a",
          "z",
          { hull: false },
        );
      } else if (variant === "microwave") {
        addBox(1.58, 0.96, 0.64, 0, 0.04, 0, "#274766");
        addBox(
          0.98,
          0.68,
          0.04,
          -0.18,
          0.04,
          0.33,
          powered ? "#f4d27a" : "#152940",
        );
        addBox(0.34, 0.68, 0.04, 0.54, 0.04, 0.33, "#182d4a");
        addBox(
          0.24,
          0.12,
          0.02,
          0.54,
          0.24,
          0.35,
          powered ? "#2dd4bf" : "#4a6470",
        );
      } else if (variant === "cooker") {
        addCyl(0.56, 0.52, 0.86, 0, -0.06, 0, "#f5f0e4", "y", { segs: 24 });
        addCyl(0.58, 0.58, 0.19, 0, 0.42, 0, "#182d4a", "y", { segs: 24 });
        addBox(0.44, 0.28, 0.06, 0, -0.08, 0.5, "#182d4a");
        addBox(
          0.24,
          0.09,
          0.03,
          0,
          -0.04,
          0.535,
          powered ? "#f4b942" : "#4a6470",
        );
      } else if (variant === "computer") {
        addBox(1.52, 0.96, 0.09, 0, 0.22, 0, "#182d4a");
        addBox(
          1.42,
          0.84,
          0.024,
          0,
          0.22,
          0.056,
          powered ? "#248f96" : "#122338",
        );
        addBox(0.18, 0.34, 0.09, 0, -0.38, -0.02, "#bccad2");
        addBox(0.68, 0.07, 0.36, 0, -0.56, 0.02, "#d0dce2");
      } else if (variant === "router") {
        addBox(1.34, 0.28, 0.62, 0, -0.22, 0, "#1b3654");
        for (const ax of [-0.46, 0.46]) {
          const ant = addCyl(0.036, 0.042, 0.88, ax, 0.28, -0.18, "#294c70", "y");
          ant.rotation.z = ax < 0 ? 0.18 : -0.18;
        }
        for (let l = 0; l < 4; l++) {
          addCyl(
            0.026,
            0.026,
            0.024,
            -0.3 + l * 0.2,
            -0.22,
            0.32,
            powered ? "#2dd4bf" : "#4a6470",
            "z",
            { segs: 12, hull: false },
          );
        }
      } else {
        addBox(d.width, d.height * 0.84, d.depth, 0, 0.02, 0, d.color);
        addBox(d.width * 0.84, d.height * 0.42, 0.04, 0, 0.16, front + 0.02, "#182d4a");
        addBox(d.width * 0.68, 0.07, 0.03, 0, -0.2, front + 0.03, "#1f9b98");
        addCyl(
          0.06,
          0.06,
          0.035,
          d.width * 0.3,
          -0.38,
          front + 0.03,
          powered ? "#2dd4bf" : "#6c828f",
          "z",
          { segs: 16, hull: false },
        );
      }

      // Recessed shrouded AC 3-pin inlet block at bottom of every appliance
      addBox(0.72, 0.2, 0.18, 0, -d.height * 0.47, front * 0.72, "#182d4a");
    }
  }

  // Render crisp ink-outlined tactile 3D pin headers & connectors at EVERY port's exact coordinate!
  for (const port of assetPorts(node)) {
    const px = port.world.x;
    const py = port.world.y;
    const pz = port.world.z;
    const ringColor = conductorHex(port);
    const verticalDir = port.position === "top" ? 1 : -1;

    if (port.connector === "mc4") {
      // Shrouded MC4 barrel + vivid polarity collar + brass contact pin
      addCyl(0.056, 0.062, 0.14, px, py - verticalDir * 0.02, pz - 0.02, "#23354c", "y", {
        segs: 12,
      });
      addCyl(0.064, 0.064, 0.042, px, py, pz - 0.02, ringColor, "y", {
        segs: 12,
        hull: false,
      });
      addCyl(0.034, 0.034, 0.055, px, py, pz + 0.028, "#f0c659", "z", {
        segs: 12,
        hull: false,
      });
    } else if (port.connector === "lug") {
      // Heavy-duty shrouded M8 Copper/Brass terminal post + hex nut + vivid polarity collar
      addBox(0.13, 0.08, 0.13, px, py - verticalDir * 0.05, pz, ringColor);
      addCyl(0.052, 0.052, 0.11, px, py + verticalDir * 0.015, pz, "#f0c659", "y", {
        segs: 6,
      });
      addCyl(0.035, 0.035, 0.045, px, py, pz + 0.032, "#ffe082", "z", {
        segs: 12,
        hull: false,
      });
    } else if (port.connector === "plug") {
      // Recessed IEC/Schuko AC pin housing + brass prong
      addBox(0.105, 0.105, 0.06, px, py, pz - 0.015, ringColor);
      addCyl(0.032, 0.032, 0.065, px, py, pz + 0.02, "#f0c659", "z", {
        segs: 12,
        hull: false,
      });
    } else {
      // Arduino/DIN shrouded terminal cage + vivid polarity collar + slotted brass screw
      addBox(0.115, 0.115, 0.07, px, py, pz - 0.02, "#1c3352");
      addBox(0.092, 0.092, 0.03, px, py, pz + 0.01, ringColor, { outlineOpacity: 0.8 });
      addCyl(0.034, 0.034, 0.036, px, py, pz + 0.026, "#f0c659", "z", {
        segs: 12,
        hull: false,
      });
      addBox(0.046, 0.011, 0.012, px, py, pz + 0.046, INK_COLOR, { outline: false });
    }
  }

  return group;
}

export function disposeAsset(group: THREE.Group) {
  group.traverse((object) => {
    if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((m) => {
        if ("map" in m && m.map instanceof THREE.Texture) {
          m.map.dispose();
        }
        m.dispose();
      });
    }
  });
}
