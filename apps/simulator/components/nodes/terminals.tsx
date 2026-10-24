import { Handle, Position } from "@xyflow/react";
import { portsFor } from "@aeternova/component-catalog";
import type { ProjectNode, ProjectEdge } from "@aeternova/schema";
import { ART_WIDTH, ART_HEIGHT } from "./device-art";

/** Coordinates in SVG units; percentage positioning keeps artwork and handles aligned. */
export function terminalLayout(node: ProjectNode) {
  const ports = portsFor(node);
  const topMounted = [
    "solar_panel",
    "solar_array",
    "battery",
    "battery_bank",
  ].includes(node.type);
  const y = topMounted ? 25 : node.type === "grid" ? 118 : 148;
  const spacing = ports.length > 2 ? 39 : 50;
  return ports.map((port, index) => ({
    ...port,
    x: ART_WIDTH / 2 + (index - (ports.length - 1) / 2) * spacing,
    y,
    position: topMounted ? Position.Top : Position.Bottom,
    label: port.domain === "ac" ? "L / N" : "+ / −",
  }));
}
export function Terminals({
  node,
  edges,
  readOnly,
}: {
  node: ProjectNode;
  edges: ProjectEdge[];
  readOnly: boolean;
}) {
  return terminalLayout(node).map((port) => {
    const connected = edges.some(
      (e) =>
        (e.source === node.id && e.sourceHandle === port.id) ||
        (e.target === node.id && e.targetHandle === port.id),
    );
    return (
      <div
        key={port.id}
        className={`device-terminal ${connected ? "is-connected" : ""}`}
        style={{
          left: `${(port.x / ART_WIDTH) * 100}%`,
          top: `${(port.y / ART_HEIGHT) * 100}%`,
        }}
      >
        <span className={`terminal-pair domain-${port.domain}`}>
          {port.label}
        </span>
        {(["target", "source"] as const)
          .filter((type) =>
            type === "target"
              ? port.direction !== "output"
              : port.direction !== "input",
          )
          .map((type) => (
            <Handle
              key={type}
              id={port.id}
              type={type}
              position={port.position}
              isConnectable={!readOnly}
              className={`physical-handle ${connected ? "is-connected" : ""}`}
              style={{
                position: "absolute",
                left:
                  port.direction === "bidirectional"
                    ? type === "target"
                      ? "25%"
                      : "75%"
                    : "50%",
                top: "50%",
                right: "auto",
                bottom: "auto",
                transform: "translate(-50%, -50%)",
              }}
              title={`${port.id}: ${port.label} · paired ${port.domain.toUpperCase()} cable · ${type === "target" ? "input" : "output"}`}
              role="img"
              aria-label={`${String(node.data.name)} ${port.id} ${port.label} ${type}`}
            />
          ))}
      </div>
    );
  });
}
