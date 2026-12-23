import { useCanvas, assetPorts } from "@aeternova/canvas";
const Position = { Top: "top", Bottom: "bottom" } as const;
import {
  portsFor,
  getDefinition,
  connectionError,
} from "@aeternova/component-catalog";
import type { ProjectNode, ProjectEdge } from "@aeternova/schema";
import { useEditor } from "../../stores/editor";
import { ART_WIDTH, ART_HEIGHT } from "./device-art";

/** Coordinates in SVG units; percentage positioning keeps artwork and handles aligned. */
export function terminalLayout(
  node: ProjectNode,
  renderMode: "2d" | "3d" = "2d",
  angle = 18,
) {
  if (renderMode === "3d") return assetPorts(node, angle);
  const ports = portsFor(node);
  const topMounted = [
    "solar_panel",
    "solar_array",
    "battery",
    "battery_bank",
  ].includes(node.type);
  const y = topMounted ? 25 : node.type === "grid" ? 118 : 148;
  const spacing = Math.min(8, 70 / Math.max(1, ports.length - 1));
  // Coordinates share the artwork viewBox: cable ends land on the device sockets.
  const anchors: Record<string, [number, number][]> = {
    battery: [
      [110, 13],
      [130, 13],
      [140, 27],
    ],
    battery_bank: [
      [110, 13],
      [130, 13],
      [140, 27],
    ],
    hybrid_inverter: [
      [87, 164],
      [97, 164],
      [74, 153],
      [110, 164],
      [122, 164],
      [77, 160],
      [136, 164],
      [142, 164],
      [148, 164],
      [153, 164],
      [159, 164],
      [166, 153],
    ],
    grid_inverter: [
      [87, 164],
      [97, 164],
      [74, 153],
      [136, 164],
      [142, 164],
      [148, 164],
      [153, 164],
      [159, 164],
      [166, 153],
    ],
    breaker: [
      [114, 28],
      [120, 28],
      [126, 28],
      [114, 154],
      [120, 154],
      [126, 154],
    ],
    fuse: [
      [114, 28],
      [120, 28],
      [126, 28],
      [114, 154],
      [120, 154],
      [126, 154],
    ],
  };
  const anchorFor = (port: (typeof ports)[number]) => {
    const group = getDefinition(node.type).ports.findIndex(
      (p) => p.id === port.id.split(":")[0],
    );
    const conductor =
      port.conductor === "negative" ? 1 : port.conductor === "ground" ? 2 : 0;
    return anchors[node.type]?.[group * 3 + conductor];
  };
  return ports.map((port, index) => ({
    ...port,
    x:
      anchorFor(port)?.[0] ??
      ART_WIDTH / 2 + (index - (ports.length - 1) / 2) * spacing,
    y: anchorFor(port)?.[1] ?? y,
    position:
      (anchorFor(port)?.[1] ?? y) < ART_HEIGHT / 2
        ? Position.Top
        : Position.Bottom,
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
  }));
}
export function Terminals({
  node,
  edges,
  readOnly,
  renderMode,
  angle,
}: {
  node: ProjectNode;
  edges: ProjectEdge[];
  readOnly: boolean;
  renderMode: "2d" | "3d";
  angle: number;
}) {
  const canvas = useCanvas();
  return terminalLayout(node, renderMode, angle).map((port) => {
    const connected = edges.some(
      (e) =>
        (e.source === node.id && e.sourceHandle === port.id) ||
        (e.target === node.id && e.targetHandle === port.id),
    );
    const connector =
      "connector" in port && typeof port.connector === "string"
        ? port.connector
        : "screw";
    const groupLabel =
      "groupLabel" in port && typeof port.groupLabel === "string"
        ? port.groupLabel
        : port.id.split(":")[0].toUpperCase();
    const isSource =
      canvas.activePort?.nodeId === node.id &&
      canvas.activePort?.handle === port.id;
    const isCompatible = (() => {
      if (
        !canvas.activePort ||
        connected ||
        isSource ||
        canvas.activePort.nodeId === node.id
      )
        return false;
      const allNodes = useEditor.getState().project.nodes;
      const forward = !connectionError(allNodes, {
        id: "preview",
        source: canvas.activePort.nodeId,
        sourceHandle: canvas.activePort.handle,
        target: node.id,
        targetHandle: port.id,
      });
      if (forward) return true;
      return !connectionError(allNodes, {
        id: "preview",
        source: node.id,
        sourceHandle: port.id,
        target: canvas.activePort.nodeId,
        targetHandle: canvas.activePort.handle,
      });
    })();
    return (
      <div
        key={port.id}
        className={`device-terminal ${connected ? "is-connected" : ""} ${isSource ? "is-wiring-source" : ""} ${isCompatible ? "is-compatible" : ""}`}
        data-conductor={port.conductor ?? "positive"}
        data-domain={port.domain}
        data-connector={connector}
        style={{
          left: `${(port.x / ART_WIDTH) * 100}%`,
          top: `${(port.y / ART_HEIGHT) * 100}%`,
        }}
      >
        <span className={`socket-label socket-label-${port.position}`}>
          <b>{groupLabel}</b> · {port.label} <i>{connector.toUpperCase()}</i>
        </span>
        <button
          type="button"
          className={`canvas-port physical-handle ${connected ? "is-connected" : ""} ${isSource ? "connecting" : ""} ${isCompatible ? "valid" : ""}`}
          data-port={port.id}
          data-conductor={port.conductor ?? "positive"}
          data-domain={port.domain}
          data-connector={connector}
          disabled={readOnly || connected}
          onPointerDown={(event) => {
            event.stopPropagation();
            event.preventDefault();
            const endpoint = {
              nodeId: node.id,
              handle: port.id,
              position: {
                x: node.position.x + port.x,
                y: node.position.y + port.y,
              },
            };
            if (canvas.activePort) canvas.finishPort(endpoint);
            else canvas.beginPort(endpoint);
          }}
          onPointerUp={(event) => {
            event.stopPropagation();
            canvas.finishPort({
              nodeId: node.id,
              handle: port.id,
              position: {
                x: node.position.x + port.x,
                y: node.position.y + port.y,
              },
            });
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            const endpoint = {
              nodeId: node.id,
              handle: port.id,
              position: {
                x: node.position.x + port.x,
                y: node.position.y + port.y,
              },
            };
            if (canvas.activePort) canvas.finishPort(endpoint);
            else canvas.beginPort(endpoint);
          }}
          title={`${groupLabel} (${port.id}) · ${port.label} · ${connector.toUpperCase()} · ${port.domain.toUpperCase()} · ${connected ? "occupied" : "connect cable"}`}
          aria-label={`${String(node.data.name)} ${port.id} ${port.label} terminal`}
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            padding: 0,
          }}
        />
      </div>
    );
  });
}
