import * as THREE from "three";
import { portsFor } from "@aeternova/component-catalog";
import type { ComponentType, ProjectNode } from "@aeternova/schema";
export type AssetDefinition = {
  width: number;
  height: number;
  depth: number;
  color: string;
  shape:
    | "panel"
    | "battery"
    | "inverter"
    | "breaker"
    | "bus"
    | "meter"
    | "grid"
    | "load";
};
/** Public registry: override dimensions, materials or the mesh factory per device. */
export const assetRegistry: Record<ComponentType, AssetDefinition> = {
  solar_panel: {
    width: 1.5,
    height: 1.9,
    depth: 0.09,
    color: "#1a3450",
    shape: "panel",
  },
  solar_array: {
    width: 1.8,
    height: 1.8,
    depth: 0.09,
    color: "#1a3450",
    shape: "panel",
  },
  battery: {
    width: 1,
    height: 1.9,
    depth: 0.5,
    color: "#303d49",
    shape: "battery",
  },
  battery_bank: {
    width: 1.4,
    height: 1.9,
    depth: 0.6,
    color: "#303d49",
    shape: "battery",
  },
  hybrid_inverter: {
    width: 1.4,
    height: 1.7,
    depth: 0.4,
    color: "#e5ebe9",
    shape: "inverter",
  },
  grid_inverter: {
    width: 1.4,
    height: 1.7,
    depth: 0.4,
    color: "#dce2e5",
    shape: "inverter",
  },
  dc_controller: {
    width: 1.3,
    height: 1.2,
    depth: 0.35,
    color: "#237f82",
    shape: "inverter",
  },
  grid: {
    width: 0.75,
    height: 1.9,
    depth: 0.25,
    color: "#a2b1b3",
    shape: "grid",
  },
  meter: {
    width: 1.1,
    height: 1.5,
    depth: 0.4,
    color: "#e5ebe9",
    shape: "meter",
  },
  dc_bus: {
    width: 1.8,
    height: 0.55,
    depth: 0.3,
    color: "#b67840",
    shape: "bus",
  },
  ac_bus: {
    width: 1.8,
    height: 0.55,
    depth: 0.3,
    color: "#aeb8ba",
    shape: "bus",
  },
  breaker: {
    width: 0.8,
    height: 1.65,
    depth: 0.4,
    color: "#e5e6dc",
    shape: "breaker",
  },
  fuse: {
    width: 0.65,
    height: 1.4,
    depth: 0.3,
    color: "#dbcda5",
    shape: "breaker",
  },
  cable: {
    width: 1.6,
    height: 0.5,
    depth: 0.2,
    color: "#344d55",
    shape: "bus",
  },
  switch: {
    width: 0.9,
    height: 1.3,
    depth: 0.35,
    color: "#e4e6df",
    shape: "breaker",
  },
  appliance: {
    width: 1.25,
    height: 1.5,
    depth: 0.5,
    color: "#e0e9e8",
    shape: "load",
  },
};
export function assetCamera(angle = 18) {
  const camera = new THREE.OrthographicCamera(
    -1.9,
    1.9,
    1.425,
    -1.425,
    0.1,
    30,
  );
  const radians = THREE.MathUtils.degToRad(angle);
  camera.position.set(
    Math.sin(radians) * 7,
    angle === 0 ? 0 : 2.2,
    Math.cos(radians) * 7,
  );
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  return camera;
}
export function assetPorts(node: ProjectNode, angle = 18) {
  const definition = assetRegistry[node.type],
    ports = portsFor(node),
    camera = assetCamera(angle);
  const topPorts = ports.filter(
    (p) =>
      p.direction === "input" ||
      ["battery", "battery_bank", "solar_panel", "solar_array"].includes(
        node.type,
      ),
  );
  const bottomPorts = ports.filter((p) => !topPorts.includes(p));
  return ports.map((port) => {
    const top = topPorts.includes(port),
      row = top ? topPorts : bottomPorts,
      index = row.indexOf(port);
    const x =
      (index - (row.length - 1) / 2) *
      Math.min(0.22, (definition.width * 0.8) / Math.max(1, row.length - 1));
    const world = new THREE.Vector3(
      x,
      (top ? 1 : -1) * definition.height * 0.46,
      definition.depth / 2 + 0.055,
    );
    const projected = world.clone().project(camera);
    return {
      ...port,
      world,
      x: (projected.x + 1) * 120,
      y: (1 - projected.y) * 90,
      position: top ? ("top" as const) : ("bottom" as const),
      label:
        port.conductor === "ground"
          ? "PE"
          : port.conductor === "negative"
            ? port.domain === "ac"
              ? "N"
              : "−"
            : port.domain === "ac"
              ? "L"
              : "+",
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
export function createDeviceAsset(node: ProjectNode, powered: boolean) {
  const d = assetRegistry[node.type],
    group =
      customFactories.get(node.type)?.(node, powered, d) ?? new THREE.Group();
  const material = (color: string, metalness = 0.15) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.42 });
  const box = (
    w: number,
    h: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    color: string,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, depth),
      material(color),
    );
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const cylinder = (
    r: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    color: string,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, depth, 24),
      material(color, 0.65),
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  if (!customFactories.has(node.type)) {
    box(d.width, d.height, d.depth, 0, 0, 0, d.color);
    const front = d.depth / 2;
    if (d.shape === "panel") {
      for (let x = 0; x < 4; x++)
        for (let y = 0; y < 6; y++)
          box(
            d.width / 4 - 0.035,
            d.height / 6 - 0.035,
            0.015,
            -d.width / 2 + ((x + 0.5) * d.width) / 4,
            -d.height / 2 + ((y + 0.5) * d.height) / 6,
            front + 0.01,
            (x + y) % 2 ? "#173e64" : "#204c73",
          );
      for (const x of [-1, 1])
        box(
          0.035,
          d.height + 0.04,
          0.035,
          (x * d.width) / 2,
          0,
          front,
          "#b8c5ca",
        );
      for (const y of [-1, 1])
        box(d.width, 0.035, 0.035, 0, (y * d.height) / 2, front, "#b8c5ca");
    } else if (
      d.shape === "inverter" ||
      d.shape === "battery" ||
      d.shape === "meter"
    ) {
      box(
        d.width * 0.55,
        d.height * 0.25,
        0.035,
        0,
        0.12,
        front + 0.025,
        "#16252c",
      );
      box(
        d.width * 0.39,
        d.height * 0.13,
        0.015,
        0,
        0.15,
        front + 0.05,
        powered ? "#52c7a3" : "#42615d",
      );
      for (let i = 0; i < 4; i++)
        cylinder(
          0.027,
          0.022,
          -0.12 + i * 0.08,
          -0.07,
          front + 0.055,
          "#9dafb6",
        );
      for (let i = 0; i < 7; i++)
        box(
          d.width * 0.7,
          0.025,
          0.015,
          0,
          -d.height * 0.23 - i * 0.035,
          front + 0.015,
          "#596769",
        );
      if (d.shape === "inverter")
        box(
          d.width,
          0.18,
          d.depth + 0.025,
          0,
          -d.height / 2 + 0.09,
          0,
          "#237d84",
        );
      for (const x of [-1, 1])
        for (const y of [-1, 1])
          cylinder(
            0.028,
            0.025,
            x * d.width * 0.42,
            y * d.height * 0.38,
            front + 0.02,
            "#88969b",
          );
    } else if (d.shape === "breaker") {
      box(d.width * 0.7, d.height * 0.4, 0.04, 0, 0, front + 0.02, "#404e55");
      box(
        d.width * 0.5,
        d.height * 0.15,
        0.11,
        0,
        node.data.closed === false ? -0.14 : 0.14,
        front + 0.08,
        node.data.closed === false ? "#8a4a41" : "#237d6b",
      );
      box(d.width * 0.5, 0.04, 0.01, 0, 0.39, front + 0.04, "#9da9a7");
    } else if (d.shape === "grid") {
      box(d.width * 1.8, 0.1, 0.14, 0, d.height * 0.3, 0, "#657d87");
      box(
        d.width * 0.7,
        d.height * 0.5,
        d.depth + 0.05,
        0,
        -0.1,
        0.02,
        "#e0e5e3",
      );
      box(d.width * 0.4, 0.25, 0.02, 0, 0, front + 0.06, "#244552");
    } else if (d.shape === "bus") {
      for (let i = 0; i < 5; i++)
        cylinder(
          0.07,
          0.04,
          -d.width * 0.36 + i * d.width * 0.18,
          0,
          front + 0.02,
          "#c1c7c5",
        );
    } else {
      const kind = String(node.data.deviceKind || node.data.name).toLowerCase();
      if (kind.includes("fan") || kind.includes("kipas")) {
        const old = group.children[0] as THREE.Mesh;
        group.remove(old);
        old.geometry.dispose();
        (old.material as THREE.Material).dispose();
        box(0.08, 0.9, 0.12, 0, -0.35, 0, "#829ba4");
        box(0.8, 0.06, 0.4, 0, -0.8, 0, "#b5c7cd");
        cylinder(0.55, 0.14, 0, 0.38, 0.06, "#486f80");
        for (let i = 0; i < 6; i++) {
          const blade = box(
            0.12,
            0.8,
            0.03,
            0,
            0.38,
            0.16,
            powered ? "#74bac2" : "#a5bdc5",
          );
          blade.rotation.z = (i * Math.PI) / 3;
        }
        cylinder(0.12, 0.1, 0, 0.38, 0.2, "#cad6d9");
      } else if (kind.includes("lamp") || kind.includes("led")) {
        const old = group.children[0] as THREE.Mesh;
        group.remove(old);
        old.geometry.dispose();
        (old.material as THREE.Material).dispose();
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 32, 24),
          new THREE.MeshStandardMaterial({
            color: "#eef1e8",
            emissive: powered ? "#ffd978" : "#000000",
            emissiveIntensity: powered ? 0.8 : 0,
            roughness: 0.2,
          }),
        );
        bulb.position.y = 0.25;
        group.add(bulb);
        box(0.45, 0.55, 0.4, 0, -0.5, 0, "#83959e");
        for (let i = 0; i < 5; i++)
          box(0.5, 0.025, 0.43, 0, -0.32 - i * 0.08, 0, "#bdc7c9");
      } else {
        box(
          d.width * 0.8,
          d.height * 0.48,
          0.035,
          0,
          0.2,
          front + 0.02,
          "#345765",
        );
        box(d.width * 0.65, 0.04, 0.04, 0, -0.28, front + 0.04, "#7c9199");
        cylinder(
          0.045,
          0.02,
          d.width * 0.32,
          -0.5,
          front + 0.04,
          powered ? "#59c49c" : "#728184",
        );
      }
    }
  }
  for (const port of assetPorts(node)) {
    cylinder(0.045, 0.05, port.world.x, port.world.y, port.world.z, "#b9c4c6");
    box(
      0.045,
      0.009,
      0.008,
      port.world.x,
      port.world.y,
      port.world.z + 0.03,
      "#354b55",
    );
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
