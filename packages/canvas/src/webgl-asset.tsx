"use client";
import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import type { ProjectNode } from "@aeternova/schema";
import { assetCamera, createDeviceAsset, disposeAsset } from "./assets";
// One shared WebGL context for the entire design, including large projects.
let renderer: THREE.WebGLRenderer | null = null;
let users = 0;
let releaseTimer: ReturnType<typeof setTimeout> | undefined;
function getRenderer() {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(480, 360, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
  }
  return renderer;
}
export const WebGLAsset = memo(
  function WebGLAsset({
    node,
    powered,
    angle = 18,
    fallback,
    onUnavailable,
  }: {
    node: ProjectNode;
    powered: boolean;
    angle?: number;
    fallback: ReactNode;
    onUnavailable?: () => void;
  }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
      users++;
      if (releaseTimer) clearTimeout(releaseTimer);
      return () => {
        users--;
        if (!users)
          releaseTimer = setTimeout(() => {
            if (!users) {
              renderer?.dispose();
              renderer?.forceContextLoss();
              renderer = null;
            }
          }, 500);
      };
    }, []);
    useEffect(() => {
      let asset: THREE.Group | undefined;
      try {
        const webgl = getRenderer();
        if (webgl.getContext().isContextLost())
          throw new Error("WebGL context unavailable");
        const scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight(0xffffff, 0x526d72, 2.5));
        const light = new THREE.DirectionalLight(0xffffff, 3);
        light.position.set(-3, 5, 6);
        scene.add(light);
        asset = createDeviceAsset(node, powered);
        scene.add(asset);
        webgl.render(scene, assetCamera(angle));
        const ctx = canvas.current?.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        ctx.clearRect(0, 0, 480, 360);
        ctx.drawImage(webgl.domElement, 0, 0);
      } catch {
        setFailed(true);
        onUnavailable?.();
      } finally {
        if (asset) disposeAsset(asset);
      }
    }, [node, powered, angle, onUnavailable]);
    if (failed) return <>{fallback}</>;
    return (
      <canvas
        ref={canvas}
        width={480}
        height={360}
        className="webgl-device"
        data-renderer="webgl"
        role="img"
        aria-label={`3D ${String(node.data.name)}`}
      />
    );
  },
  (a, b) =>
    a.node.type === b.node.type &&
    JSON.stringify(a.node.data) === JSON.stringify(b.node.data) &&
    a.powered === b.powered &&
    a.angle === b.angle &&
    a.onUnavailable === b.onUnavailable,
);
