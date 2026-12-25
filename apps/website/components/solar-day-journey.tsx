"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Moon,
  Radio,
  Sun,
  Sunrise,
  Sunset,
  Zap,
} from "lucide-react";
import { LocalizedLink as Link, T, useLanguage } from "@/components/language";
import { Button, Label } from "@/components/ui";
import { site } from "@/lib/site";

type Chapter = {
  id: string;
  time: string;
  label: string;
  solarKw: number;
  batteryPct: number;
  gridKw: number;
  icon: typeof Sun;
};

const CHAPTERS: Chapter[] = [
  {
    id: "chapter-sunrise",
    time: "06:15",
    label: "Sunrise",
    solarKw: 1.2,
    batteryPct: 34,
    gridKw: 0.0,
    icon: Sunrise,
  },
  {
    id: "chapter-panels",
    time: "12:30",
    label: "Peak Solar",
    solarKw: 4.8,
    batteryPct: 68,
    gridKw: 0.0,
    icon: Sun,
  },
  {
    id: "chapter-battery",
    time: "15:45",
    label: "Battery",
    solarKw: 3.1,
    batteryPct: 96,
    gridKw: 0.0,
    icon: BatteryCharging,
  },
  {
    id: "chapter-evening",
    time: "19:30",
    label: "Evening IoT",
    solarKw: 0.0,
    batteryPct: 84,
    gridKw: 0.0,
    icon: Sunset,
  },
  {
    id: "chapter-night",
    time: "23:00",
    label: "Night",
    solarKw: 0.0,
    batteryPct: 74,
    gridKw: 0.0,
    icon: Moon,
  },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function sampleTelemetry(progress: number) {
  const scaled = clamp(progress, 0, 1) * (CHAPTERS.length - 1);
  const idx = Math.min(CHAPTERS.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  const a = CHAPTERS[idx];
  const b = CHAPTERS[idx + 1];

  const minutesA =
    Number(a.time.split(":")[0]) * 60 + Number(a.time.split(":")[1]);
  const minutesB =
    Number(b.time.split(":")[0]) * 60 + Number(b.time.split(":")[1]);
  const totalMin = Math.round(lerp(minutesA, minutesB, localT));
  const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
  const mm = String(totalMin % 60).padStart(2, "0");

  return {
    activeIndex: Math.round(scaled),
    clock: `${hh}:${mm}`,
    solarKw: lerp(a.solarKw, b.solarKw, localT),
    batteryPct: Math.round(lerp(a.batteryPct, b.batteryPct, localT)),
    gridKw: lerp(a.gridKw, b.gridKw, localT),
  };
}

function buildSolarHouseScene(scene: THREE.Scene) {
  const houseGroup = new THREE.Group();
  scene.add(houseGroup);

  const std = (
    color: string,
    roughness = 0.72,
    metalness = 0.08,
    emissive?: string,
    emissiveIntensity = 0,
  ) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      ...(emissive ? { emissive, emissiveIntensity } : {}),
    });

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Architectural site base & terraced courtyard (Aeternova Deep Navy stone palette)
  const terrainMat = std("#0e2236", 0.92, 0.04);
  const deckMat = std("#16314a", 0.84, 0.08);
  const concreteMat = std("#d8e3ec", 0.72, 0.06);
  const darkNavyTrimMat = std("#102a43", 0.52, 0.24);
  const timberMat = std("#916341", 0.78, 0.05);
  const tealAccentMat = std("#1f8a8a", 0.42, 0.25);

  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(24, 24, 0.5, 48),
    terrainMat,
  );
  ground.position.set(0, -0.26, 0);
  ground.receiveShadow = true;
  houseGroup.add(ground);

  // Subtle architectural stone terrace plinth
  addBox(houseGroup, 10.6, 0.24, 7.6, 0, 0.12, 0.3, deckMat);
  // Stepping walkway pavers
  for (let i = 0; i < 4; i++) {
    addBox(houseGroup, 1.35, 0.07, 0.52, -1.6, 0.04, 4.6 + i * 0.82, deckMat);
  }

  // Ground-floor modern tropical pavilion
  addBox(houseGroup, 7.6, 2.3, 4.8, -0.4, 1.38, -0.1, concreteMat);
  // Recessed warm timber soffit overhang
  addBox(houseGroup, 8.6, 0.22, 5.7, -0.25, 2.62, 0.15, darkNavyTrimMat);
  addBox(houseGroup, 8.2, 0.08, 5.3, -0.25, 2.48, 0.15, timberMat);
  // Porch columns
  addBox(houseGroup, 0.18, 2.24, 0.18, 3.65, 1.36, 2.55, darkNavyTrimMat);
  addBox(houseGroup, 0.18, 2.24, 0.18, -4.0, 1.36, 2.55, darkNavyTrimMat);

  // Upper cantilevered architectural volume
  addBox(houseGroup, 5.8, 2.1, 4.2, -0.9, 3.74, -0.25, concreteMat);
  // Balcony glass balustrade on right upper terrace
  const balconyGlassMat = new THREE.MeshStandardMaterial({
    color: "#66dad5",
    transparent: true,
    opacity: 0.28,
    roughness: 0.15,
    metalness: 0.3,
  });
  addBox(houseGroup, 2.15, 0.72, 0.06, 2.95, 3.1, 2.25, balconyGlassMat);
  addBox(houseGroup, 0.06, 0.72, 4.0, 4.0, 3.1, 0.28, balconyGlassMat);
  addBox(houseGroup, 2.2, 0.07, 0.1, 2.95, 3.48, 2.25, darkNavyTrimMat);

  // Recessed warm interior glow panels behind tinted architectural glass
  const interiorGlowMat = new THREE.MeshStandardMaterial({
    color: "#382b1d",
    roughness: 0.9,
    metalness: 0.02,
    emissive: new THREE.Color("#f4b942"),
    emissiveIntensity: 0.2,
  });
  const glassPaneMat = new THREE.MeshStandardMaterial({
    color: "#1a3c59",
    roughness: 0.08,
    metalness: 0.72,
    transparent: true,
    opacity: 0.44,
  });
  // Ground floor panoramic living room recessed interior + glass
  addBox(houseGroup, 4.4, 1.82, 0.08, -1.25, 1.3, 2.22, interiorGlowMat);
  addBox(houseGroup, 4.4, 1.82, 0.05, -1.25, 1.3, 2.32, glassPaneMat);
  addBox(houseGroup, 1.55, 1.82, 0.08, 2.15, 1.3, 2.22, interiorGlowMat);
  addBox(houseGroup, 1.55, 1.82, 0.05, 2.15, 1.3, 2.32, glassPaneMat);
  // Subtle horizontal interior floor/transom bars for architectural scale
  addBox(houseGroup, 4.48, 0.06, 0.16, -1.25, 2.2, 2.32, darkNavyTrimMat);
  addBox(houseGroup, 4.48, 0.06, 0.16, -1.25, 0.42, 2.32, darkNavyTrimMat);
  // Window mullions
  for (const mx of [-3.42, -2.35, -1.25, -0.15, 0.92, 1.4, 2.15, 2.9]) {
    addBox(houseGroup, 0.07, 1.88, 0.16, mx, 1.3, 2.32, darkNavyTrimMat);
  }
  // Upper floor panoramic studio window
  addBox(houseGroup, 3.9, 1.42, 0.08, -1.0, 3.74, 1.77, interiorGlowMat);
  addBox(houseGroup, 3.9, 1.42, 0.05, -1.0, 3.74, 1.87, glassPaneMat);
  addBox(houseGroup, 3.98, 0.06, 0.16, -1.0, 4.45, 1.88, darkNavyTrimMat);
  addBox(houseGroup, 3.98, 0.06, 0.16, -1.0, 3.04, 1.88, darkNavyTrimMat);
  for (const mx of [-2.92, -1.96, -1.0, -0.04, 0.92]) {
    addBox(houseGroup, 0.07, 1.48, 0.16, mx, 3.74, 1.88, darkNavyTrimMat);
  }
  // Side architectural glass slit
  addBox(houseGroup, 0.08, 1.42, 2.2, 1.94, 3.74, -0.25, interiorGlowMat);
  addBox(houseGroup, 0.05, 1.42, 2.2, 2.02, 3.74, -0.25, glassPaneMat);
  // Warm soffit terrace downlights
  for (const dx of [-2.8, -0.6, 1.6, 3.1]) {
    const downlight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12),
      interiorGlowMat,
    );
    downlight.position.set(dx, 2.43, 2.55);
    houseGroup.add(downlight);
  }
  const windowMat = interiorGlowMat;

  // Sloped Architectural Solar Roof Group (angled gently toward front-sun)
  const roofGroup = new THREE.Group();
  roofGroup.position.set(-0.9, 4.92, -0.25);
  roofGroup.rotation.x = 0.2;
  houseGroup.add(roofGroup);

  addBox(roofGroup, 6.7, 0.22, 5.1, 0, 0, 0, darkNavyTrimMat);
  addBox(roofGroup, 6.45, 0.08, 4.85, 0, -0.12, 0, timberMat);

  // 12 Monocrystalline Solar Panels in 2 rows x 6 columns on Aluminum Rails
  const panelCellMat = new THREE.MeshStandardMaterial({
    color: "#0e2b4b",
    roughness: 0.2,
    metalness: 0.62,
    emissive: new THREE.Color("#f4b942"),
    emissiveIntensity: 0.04,
  });
  const panelFrameMat = std("#b9cad6", 0.3, 0.78);

  // Mounting rails
  for (const rz of [-1.55, -0.45, 0.55, 1.65]) {
    addBox(roofGroup, 5.9, 0.05, 0.06, 0, 0.14, rz, panelFrameMat);
  }
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const px = -2.35 + col * 0.94;
      const pz = row === 0 ? -1.02 : 1.08;
      // Frame
      addBox(roofGroup, 0.87, 0.055, 1.86, px, 0.18, pz, panelFrameMat);
      // Silicon cell surface
      addBox(roofGroup, 0.81, 0.065, 1.78, px, 0.19, pz, panelCellMat);
      // Crisp silver busbar lines
      addBox(roofGroup, 0.015, 0.07, 1.74, px - 0.18, 0.195, pz, panelFrameMat);
      addBox(roofGroup, 0.015, 0.07, 1.74, px + 0.18, 0.195, pz, panelFrameMat);
    }
  }

  // Utility Wall — Aeternova Hybrid Inverter & LiFePO4 Home Battery (right exterior wall)
  const utilityGroup = new THREE.Group();
  utilityGroup.position.set(3.46, 1.38, 0.15);
  houseGroup.add(utilityGroup);

  // Architectural recessed utility alcove backing plate
  addBox(utilityGroup, 0.14, 2.05, 2.6, -0.02, 0.02, 0, darkNavyTrimMat);

  // Aeternova 5 kW Hybrid Inverter (front-right of utility wall)
  const inverterMat = std("#eef4f7", 0.35, 0.22);
  const oledMat = new THREE.MeshStandardMaterial({
    color: "#1f8a8a",
    roughness: 0.2,
    metalness: 0.2,
    emissive: new THREE.Color("#39bfb9"),
    emissiveIntensity: 0.9,
  });
  addBox(utilityGroup, 0.24, 0.92, 0.72, 0.14, 0.25, 0.58, inverterMat);
  addBox(utilityGroup, 0.26, 0.09, 0.74, 0.14, 0.69, 0.58, tealAccentMat);
  addBox(utilityGroup, 0.04, 0.32, 0.44, 0.27, 0.34, 0.58, darkNavyTrimMat);
  addBox(utilityGroup, 0.03, 0.18, 0.3, 0.285, 0.36, 0.58, oledMat);

  // Aeternova 10 kWh LiFePO4 Home Battery Pack (right next to inverter)
  const batteryBodyMat = std("#102a43", 0.4, 0.34);
  addBox(utilityGroup, 0.32, 1.36, 0.82, 0.18, -0.1, -0.48, batteryBodyMat);
  addBox(utilityGroup, 0.34, 0.08, 0.84, 0.18, 0.52, -0.48, tealAccentMat);

  // 5 Dynamic SOC LED Bars on the Home Battery
  const socBarMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 5; i++) {
    const barMat = new THREE.MeshStandardMaterial({
      color: i === 0 ? "#f4b942" : "#39bfb9",
      roughness: 0.2,
      metalness: 0.1,
      emissive: new THREE.Color(i === 0 ? "#f4b942" : "#39bfb9"),
      emissiveIntensity: 1.0,
    });
    socBarMats.push(barMat);
    addBox(
      utilityGroup,
      0.04,
      0.085,
      0.42,
      0.35,
      -0.32 + i * 0.17,
      -0.48,
      barMat,
    );
  }

  // Visible Conduit Pipe connecting Roof -> Inverter -> Battery -> House Interior
  const conduitPoints = [
    new THREE.Vector3(1.85, 4.9, 0.75),
    new THREE.Vector3(3.52, 4.6, 0.75),
    new THREE.Vector3(3.52, 2.3, 0.75),
    new THREE.Vector3(3.6, 1.65, 0.72),
    new THREE.Vector3(3.62, 1.3, 0.12),
    new THREE.Vector3(3.62, 1.3, -0.34),
  ];
  const conduitCurve = new THREE.CatmullRomCurve3(conduitPoints);
  const conduitMesh = new THREE.Mesh(
    new THREE.TubeGeometry(conduitCurve, 44, 0.036, 8, false),
    std("#2a4863", 0.45, 0.55),
  );
  houseGroup.add(conduitMesh);

  // Animated 3D Energy Pulses travelling along the solar conduit (living loop!)
  const pulseMat = new THREE.MeshBasicMaterial({ color: "#f4b942" });
  const pulseGeo = new THREE.SphereGeometry(0.068, 12, 12);
  const pulses: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(pulseGeo, pulseMat);
    houseGroup.add(p);
    pulses.push(p);
  }

  // Stylized Architectural Trees & Landscape Accents (clean modern geometric foliage)
  const trunkMat = std("#42352c", 0.9, 0.02);
  const foliageDarkMat = std("#154a52", 0.85, 0.04);
  const foliageLightMat = std("#1f6b6d", 0.82, 0.04);
  const trees: Array<[number, number, number]> = [
    [-5.8, -1.8, 1.15],
    [-5.2, 2.2, 0.9],
    [5.8, -1.9, 1.2],
    [5.4, 2.6, 0.85],
    [-2.5, -4.6, 1.3],
    [2.4, -4.9, 1.1],
  ];
  for (const [tx, tz, sc] of trees) {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);
    tGroup.scale.setScalar(sc);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 1.3, 8),
      trunkMat,
    );
    trunk.position.y = 0.65;
    trunk.castShadow = true;
    tGroup.add(trunk);

    const crown1 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.82, 1),
      foliageDarkMat,
    );
    crown1.position.set(0, 1.75, 0);
    crown1.scale.set(1.1, 0.85, 1.1);
    crown1.castShadow = true;
    tGroup.add(crown1);

    const crown2 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.56, 1),
      foliageLightMat,
    );
    crown2.position.set(0.32, 2.15, 0.22);
    crown2.castShadow = true;
    tGroup.add(crown2);
    houseGroup.add(tGroup);
  }

  // Subtle Custom IoT Telemetry Rings (pulse cleanly in Ocean Teal #39bfb9)
  const iotLocations = [
    new THREE.Vector3(-0.8, 5.45, -0.2), // Rooftop irradiance node
    new THREE.Vector3(3.85, 1.45, -0.35), // Battery / Inverter BMS node
    new THREE.Vector3(-1.3, 1.65, 2.75), // Smart Home hub node
  ];
  const iotRingMat = new THREE.MeshBasicMaterial({
    color: "#39bfb9",
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  });
  const iotRings: THREE.Mesh[] = [];
  for (const pos of iotLocations) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.23, 28), iotRingMat);
    ring.position.copy(pos);
    ring.rotation.x = -Math.PI / 2;
    houseGroup.add(ring);
    iotRings.push(ring);
  }

  // Glowing Solar Orb (arcs across the sky from sunrise to sunset)
  const sunOrbMat = new THREE.MeshBasicMaterial({ color: "#ffda82" });
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), sunOrbMat);
  scene.add(sunOrb);

  // Subtle Night Starfield (fades in smoothly during Evening & Night chapters)
  const starCount = 180;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 137.5) % 360) * (Math.PI / 180);
    const phi = ((i * 29.3) % 68 + 12) * (Math.PI / 180);
    const r = 34 + (i % 7) * 1.4;
    starPositions[i * 3] = r * Math.cos(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) + 4;
    starPositions[i * 3 + 2] = r * Math.cos(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: "#f4f7fa",
    size: 0.22,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Dynamic Lighting Rig
  const hemiLight = new THREE.HemisphereLight("#cfe5f7", "#0c1f33", 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight("#ffda82", 2.1);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 42;
  sunLight.shadow.camera.left = -11;
  sunLight.shadow.camera.right = 11;
  sunLight.shadow.camera.top = 11;
  sunLight.shadow.camera.bottom = -11;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const tealFill = new THREE.DirectionalLight("#39bfb9", 0.55);
  tealFill.position.set(-8, 4, -7);
  scene.add(tealFill);

  const interiorLight = new THREE.PointLight("#f4b942", 0.4, 14, 1.5);
  interiorLight.position.set(-0.6, 2.2, 3.2);
  scene.add(interiorLight);

  const batteryGlow = new THREE.PointLight("#39bfb9", 0.6, 6, 1.8);
  batteryGlow.position.set(4.5, 1.6, 0.2);
  scene.add(batteryGlow);

  return {
    conduitCurve,
    pulses,
    pulseMat,
    socBarMats,
    windowMat,
    panelCellMat,
    iotRings,
    iotRingMat,
    sunOrb,
    sunOrbMat,
    stars,
    starMat,
    hemiLight,
    sunLight,
    interiorLight,
    batteryGlow,
  };
}

export function SolarDayJourney() {
  const { t } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const [hud, setHud] = useState(() => sampleTelemetry(0));

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      canvas.style.display = "none";
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color("#0e253b");
    scene.background = skyColor;
    const fog = new THREE.FogExp2("#0e253b", 0.022);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 120);
    const rig = buildSolarHouseScene(scene);

    // Continuous 5-chapter cinematic camera move:
    // 0.00 Sunrise Hero -> 0.25 Rooftop Panels -> 0.50 Utility Wall Battery -> 0.75 Evening IoT Facade -> 1.00 Night Wide
    const cameraPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(10.8, 5.4, 12.2), // 06:15 Sunrise wide establishing
      new THREE.Vector3(4.6, 8.2, 7.4), // 12:30 Swoop high over rooftop solar array
      new THREE.Vector3(9.4, 3.0, 2.8), // 15:45 Glide close to utility wall inverter & battery
      new THREE.Vector3(-6.8, 4.6, 12.8), // 19:30 Orbit to full glowing evening house & IoT
      new THREE.Vector3(8.2, 5.0, 14.2), // 23:00 Pull back to serene starry midnight autonomy
    ]);

    const cameraLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 2.4, 0.0),
      new THREE.Vector3(-0.9, 4.9, -0.2),
      new THREE.Vector3(3.4, 1.5, 0.0),
      new THREE.Vector3(0.2, 2.5, 0.2),
      new THREE.Vector3(0.0, 2.3, 0.0),
    ]);

    // Sky & light color stops locked strictly to Aeternova's Navy / Gold / Teal palette
    const skyStops = [
      new THREE.Color("#132e4a"), // 06:15 Dawn Navy
      new THREE.Color("#173b5c"), // 12:30 Bright Architectural Navy
      new THREE.Color("#142c47"), // 15:45 Golden-Hour Navy
      new THREE.Color("#0b1d30"), // 19:30 Twilight Navy
      new THREE.Color("#071321"), // 23:00 Midnight Navy
    ];
    const sunStops = [
      new THREE.Color("#ffcf70"), // Sunrise Gold
      new THREE.Color("#fff7e8"), // Peak Daylight
      new THREE.Color("#f4b942"), // Afternoon Solar Gold
      new THREE.Color("#73b8d9"), // Twilight Blue
      new THREE.Color("#4f87a8"), // Moonlight Cool
    ];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent || !renderer) return;
      const w = parent.clientWidth || window.innerWidth;
      const h = parent.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let targetProgress = 0;
    let currentProgress = 0;
    let lastHudUpdate = -1;

    const updateScrollProgress = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = clamp(-rect.top, 0, scrollable);
      targetProgress = scrolled / scrollable;
      progressRef.current = targetProgress;
    };
    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });

    let visible = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "160px 0px" },
    );
    visibilityObserver.observe(track);

    let raf = 0;
    const startTime = performance.now();
    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const tmpSky = new THREE.Color();
    const tmpSun = new THREE.Color();

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      if (!visible || !renderer) return;

      const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;
      currentProgress +=
        (targetProgress - currentProgress) * (reducedMotion ? 1 : 0.085);
      const p = clamp(currentProgress, 0, 1);

      if (Math.abs(p - lastHudUpdate) > 0.008) {
        lastHudUpdate = p;
        setHud(sampleTelemetry(p));
      }

      // 1. Camera continuous glide + subtle living-loop breath
      cameraPosCurve.getPointAt(p, tmpPos);
      cameraLookCurve.getPointAt(p, tmpLook);
      if (!reducedMotion) {
        tmpPos.x += Math.sin(elapsed * 0.55) * 0.18;
        tmpPos.y += Math.cos(elapsed * 0.42) * 0.1;
      }
      camera.position.copy(tmpPos);
      camera.lookAt(tmpLook);

      // 2. Sky, fog & sun color interpolation across the 24h cycle
      const stopPos = p * (skyStops.length - 1);
      const sIdx = Math.min(skyStops.length - 2, Math.floor(stopPos));
      const sT = stopPos - sIdx;
      tmpSky.lerpColors(skyStops[sIdx], skyStops[sIdx + 1], sT);
      tmpSun.lerpColors(sunStops[sIdx], sunStops[sIdx + 1], sT);
      scene.background = tmpSky;
      fog.color.copy(tmpSky);

      // 3. Sun arc across the sky (rises east, peaks noon, sets west)
      const sunAngle = lerp(0.18, Math.PI * 1.16, p);
      const sunX = Math.cos(sunAngle) * 18;
      const sunY = Math.sin(sunAngle) * 14.5 + 0.5;
      const sunZ = -12 + Math.sin(sunAngle) * 6;
      rig.sunOrb.position.set(sunX, sunY, sunZ);
      rig.sunOrb.visible = sunY > -1.5;
      rig.sunOrbMat.color.copy(tmpSun);

      const daylight = clamp(Math.sin(clamp(sunAngle, 0, Math.PI)), 0, 1);
      const nightFactor = clamp((p - 0.58) / 0.3, 0, 1);

      rig.sunLight.position.set(
        sunX * 0.85,
        Math.max(4.5, sunY * 0.9),
        Math.max(4, sunZ + 12),
      );
      rig.sunLight.color.copy(tmpSun);
      rig.sunLight.intensity = lerp(0.55, 2.45, daylight);
      rig.hemiLight.intensity = lerp(0.45, 1.05, daylight);

      // 4. House interior golden windows glow up smoothly at dusk & night
      const warmWindowGlow = lerp(0.08, 1.55, nightFactor);
      rig.windowMat.emissiveIntensity =
        warmWindowGlow +
        (reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.04 * nightFactor);
      rig.interiorLight.intensity = lerp(0.2, 3.6, nightFactor);
      rig.starMat.opacity = clamp((p - 0.64) / 0.25, 0, 0.85);
      if (!reducedMotion) rig.stars.rotation.y = elapsed * 0.008;

      // 5. Solar panel subtle midday golden sheen
      rig.panelCellMat.emissiveIntensity =
        0.02 + daylight * 0.14 * (0.85 + 0.15 * Math.sin(elapsed * 2.0));

      // 6. Battery SOC live 5-bar indicator + glowing conduit pulses
      const telemetry = sampleTelemetry(p);
      const litBars = Math.max(1, Math.round((telemetry.batteryPct / 100) * 5));
      rig.socBarMats.forEach((mat, i) => {
        const isLit = i < litBars;
        mat.emissiveIntensity = isLit
          ? 0.95 + (reducedMotion ? 0 : Math.sin(elapsed * 3 + i) * 0.18)
          : 0.06;
      });

      // Energy pulse flow: daytime = Solar Gold (Roof -> Battery), evening/night = Ocean Teal (Battery -> House)
      const isDischarging = p > 0.64;
      rig.pulseMat.color.set(isDischarging ? "#39bfb9" : "#f4b942");
      const speed = isDischarging ? 0.22 : lerp(0.18, 0.45, daylight);
      rig.pulses.forEach((pulse, i) => {
        const raw = (elapsed * speed + i / rig.pulses.length) % 1;
        const u = isDischarging ? 1 - raw : raw;
        rig.conduitCurve.getPointAt(u, pulse.position);
      });

      // 7. Living-loop Custom IoT telemetry rings (accented in Evening IoT chapter)
      const iotBoost = 1 + clamp(1 - Math.abs(p - 0.75) * 4, 0, 1) * 0.7;
      rig.iotRings.forEach((ring, i) => {
        const phase = (elapsed * 0.55 + i * 0.33) % 1;
        const sc = 0.8 + phase * 2.1 * iotBoost;
        ring.scale.set(sc, sc, 1);
      });
      rig.iotRingMat.opacity = 0.28 + clamp(1 - Math.abs(p - 0.75) * 3.5, 0, 1) * 0.5;

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", updateScrollProgress);
      visibilityObserver.disconnect();
      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.LineSegments
        ) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer?.dispose();
    };
  }, []);

  const scrollToChapter = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={trackRef} className="solar-journey-track">
      {/* Sticky full-viewport 3D architectural stage */}
      <div className="solar-stage-sticky">
        <div className="solar-stage-fallback" aria-hidden="true" />
        <canvas
          ref={canvasRef}
          className="solar-stage-canvas"
          aria-hidden="true"
        />
        <div className="solar-stage-vignette" aria-hidden="true" />

        {/* Right-side interactive 24-hour chapter rail (desktop) */}
        <nav
          className="day-rail"
          aria-label={t("Jump to time of day")}
        >
          <span className="day-rail-eyebrow">
            <T>{"24-HOUR SOLAR CYCLE"}</T>
          </span>
          <div className="day-rail-list">
            {CHAPTERS.map((ch, idx) => {
              const Icon = ch.icon;
              const isActive = hud.activeIndex === idx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`day-rail-item ${isActive ? "is-active" : ""}`}
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => scrollToChapter(ch.id)}
                >
                  <span className="day-rail-time">{ch.time}</span>
                  <span className="day-rail-dot" aria-hidden="true">
                    <Icon size={12} />
                  </span>
                  <span className="day-rail-name">
                    <T>{ch.label}</T>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom-left live house energy telemetry ribbon */}
        <div className="day-telemetry-bar" aria-live="polite">
          <div className="day-telemetry-clock">
            <Zap size={14} aria-hidden="true" />
            <strong>{hud.clock} WIB</strong>
            <span>
              <T>{CHAPTERS[hud.activeIndex].label}</T>
            </span>
          </div>
          <div className="day-telemetry-divider" aria-hidden="true" />
          <div className="day-telemetry-stat">
            <span>
              <T>{"Solar Output"}</T>
            </span>
            <strong className="tone-gold">{hud.solarKw.toFixed(1)} kW</strong>
          </div>
          <div className="day-telemetry-stat">
            <span>
              <T>{"Home Battery"}</T>
            </span>
            <strong className="tone-teal">{hud.batteryPct}%</strong>
          </div>
          <div className="day-telemetry-stat hide-xs">
            <span>
              <T>{"Grid Import"}</T>
            </span>
            <strong>{hud.gridKw.toFixed(1)} kW</strong>
          </div>
        </div>
      </div>

      {/* Scroll-Choreographed Story Chapters Overlaid Over the Continuous 3D Stage */}
      <div className="solar-chapters">
        {/* CHAPTER 01 — 06:15 SUNRISE (HERO) */}
        <section id="chapter-sunrise" className="journey-chapter chapter-hero">
          <div className="container chapter-hero-inner">
            <div className="chapter-hero-copy">
              <Label>
                <T>{"SOLAR ENERGY × CUSTOM IoT"}</T>
              </Label>
              <h1>
                <T>{" Powering a smarter, "}</T>
                <br />
                <T>{" more sustainable "}</T>
                <br />
                <span>
                  <T>{"future."}</T>
                </span>
              </h1>
              <p>
                <T>
                  {
                    " Aeternova designs connected solar energy and custom IoT systems built around the way you live, work, and grow. "
                  }
                </T>
              </p>
              <div className="cta-row">
                <Button href={site.simulator}>
                  <T>{"Open Solar Studio"}</T>
                </Button>
                <Button href="/solar-energy" secondary>
                  <T>{"Explore Solar Solutions"}</T>
                </Button>
                <Button href="/contact?service=iot" secondary>
                  <T>{" Discuss an IoT Project "}</T>
                </Button>
              </div>
              <a href="#chapter-panels" className="scroll-hint journey-scroll-hint">
                <span>
                  <ArrowDown size={15} />
                </span>
                <T>{" SCROLL TO EXPLORE "}</T>
              </a>
            </div>
          </div>
        </section>

        {/* CHAPTER 02 — 12:30 PEAK SUNSHINE (ROOFTOP SOLAR PANELS) */}
        <section id="chapter-panels" className="journey-chapter align-left">
          <div className="container">
            <article className="chapter-card">
              <div className="chapter-card-meta">
                <span className="chapter-badge">
                  <Sun size={14} aria-hidden="true" />
                  <T>{"01 / SOLAR ENERGY"}</T>
                </span>
                <span className="chapter-clock-tag">12:30 WIB</span>
              </div>
              <h2>
                <T>{" Clean energy. "}</T>
                <br />
                <T>{" Engineered around you. "}</T>
              </h2>
              <p>
                <T>
                  {
                    " Mulai dari 500 W hingga skala komersial. Sistem solar yang dirancang mengikuti kebutuhan energi dan kondisi nyata Anda. "
                  }
                </T>
              </p>
              <div className="chapter-metrics">
                <div>
                  <strong>4.8 kW</strong>
                  <span>
                    <T>{"Peak output"}</T>
                  </span>
                </div>
                <div>
                  <strong>24.6 kWh</strong>
                  <span>
                    <T>{"Daily yield"}</T>
                  </span>
                </div>
                <div>
                  <strong>
                    500 W <ArrowRight size={13} aria-hidden="true" /> +
                  </strong>
                  <span>
                    <T>{"DESIGNED TO SCALE"}</T>
                  </span>
                </div>
              </div>
              <div className="tags">
                <span>
                  <T>{"Residential"}</T>
                </span>
                <span>
                  <T>{"Commercial"}</T>
                </span>
                <span>
                  <T>{"Hybrid & Off-grid"}</T>
                </span>
              </div>
              <div className="chapter-actions">
                <Button href="/solar-energy">
                  <T>{"Explore Solar Energy"}</T>
                </Button>
              </div>
            </article>
          </div>
        </section>

        {/* CHAPTER 03 — 15:45 HOME BATTERY & HYBRID INVERTER */}
        <section id="chapter-battery" className="journey-chapter align-right">
          <div className="container">
            <article className="chapter-card">
              <div className="chapter-card-meta">
                <span className="chapter-badge tone-teal">
                  <BatteryCharging size={14} aria-hidden="true" />
                  <T>{"02 / HOME BATTERY & HYBRID"}</T>
                </span>
                <span className="chapter-clock-tag">15:45 WIB</span>
              </div>
              <h2>
                <T>{"Store midday sunshine."}</T>
                <br />
                <T>{"Power every evening."}</T>
              </h2>
              <p>
                <T>
                  {
                    "Surplus daytime energy fills your LiFePO4 battery automatically—keeping essential loads running smoothly through dusk, peak tariffs, and grid outages."
                  }
                </T>
              </p>
              <div className="chapter-metrics">
                <div>
                  <strong>96%</strong>
                  <span>
                    <T>{"Stored energy"}</T>
                  </span>
                </div>
                <div>
                  <strong>10 kWh</strong>
                  <span>LiFePO4 48V</span>
                </div>
                <div>
                  <strong>&lt; 10 ms</strong>
                  <span>
                    <T>{"Seamless backup"}</T>
                  </span>
                </div>
              </div>
              <div className="chapter-actions">
                <Button href={site.simulator}>
                  <T>{"Try in 3D Simulator"}</T>
                </Button>
              </div>
            </article>
          </div>
        </section>

        {/* CHAPTER 04 — 19:30 EVENING INTELLIGENCE (CUSTOM IoT) */}
        <section id="chapter-evening" className="journey-chapter align-left">
          <div className="container">
            <article className="chapter-card">
              <div className="chapter-card-meta">
                <span className="chapter-badge tone-teal">
                  <Radio size={14} aria-hidden="true" />
                  <T>{"03 / CUSTOM IoT"}</T>
                </span>
                <span className="chapter-clock-tag">19:30 WIB</span>
              </div>
              <h2>
                <T>{" Connect. Measure. "}</T>
                <br />
                <T>{" Automate. "}</T>
              </h2>
              <p>
                <T>
                  {
                    " Ubah data menjadi tindakan. Sensor, dashboard, dan otomasi yang dibangun untuk cara kerja Anda. "
                  }
                </T>
              </p>
              <div className="tags">
                <span>
                  <T>{"Smart Home"}</T>
                </span>
                <span>
                  <T>{"Smart Farming"}</T>
                </span>
                <span>
                  <T>{"Energy Monitoring"}</T>
                </span>
              </div>
              <div className="chapter-actions">
                <Button href="/custom-iot">
                  <T>{"Explore Custom IoT"}</T>
                </Button>
              </div>
            </article>
          </div>
        </section>

        {/* CHAPTER 05 — 23:00 NIGHT AUTONOMY */}
        <section id="chapter-night" className="journey-chapter align-right">
          <div className="container">
            <article className="chapter-card">
              <div className="chapter-card-meta">
                <span className="chapter-badge">
                  <Moon size={14} aria-hidden="true" />
                  <T>{"ENERGY. INTELLIGENCE. TOGETHER."}</T>
                </span>
                <span className="chapter-clock-tag">23:00 WIB</span>
              </div>
              <h2>
                <T>{" Energy systems designed "}</T>
                <br />
                <T>{" as one "}</T>
                <span className="serif">
                  <T>{"connected"}</T>
                </span>{" "}
                <T>{" ecosystem. "}</T>
              </h2>
              <p>
                <T>
                  {
                    " Aeternova menghubungkan perancangan solar, integrasi hardware, dan software yang cerdas. Dari kebutuhan pertama hingga sistem yang dapat Anda pantau dan kembangkan. "
                  }
                </T>
              </p>
              <div className="chapter-metrics">
                <div>
                  <strong>74%</strong>
                  <span>
                    <T>{"Night autonomy"}</T>
                  </span>
                </div>
                <div>
                  <strong>0.0 kW</strong>
                  <span>
                    <T>{"Grid Import"}</T>
                  </span>
                </div>
                <div>
                  <strong>24/7</strong>
                  <span>
                    <T>{"Energy Monitoring"}</T>
                  </span>
                </div>
              </div>
              <div className="chapter-actions">
                <Button href="/contact?service=solar">
                  <T>{"Solar Assessment"}</T>
                </Button>
                <Link href="/about" className="text-link">
                  <T>{" Get to know Aeternova "}</T>
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
