"use client";

import { memo, useRef } from "react";
import { useCanvas } from "@aeternova/canvas";
import type { ProjectEdge } from "@aeternova/schema";
import {
  cableRoute,
  roundedCablePath,
  type CablePoint,
} from "../../lib/cable-routing";
import { useEditor } from "../../stores/editor";

export type CableEdgeData = {
  domain: "ac" | "dc" | "pv" | "battery";
  conductor: "positive" | "negative" | "ground";
  cable?: ProjectEdge["cable"];
  readOnly: boolean;
  running: boolean;
  wireLabel: string;
};
export type PhysicalCableProps = {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition: "top" | "bottom";
  targetPosition: "top" | "bottom";
  selected?: boolean;
  data: CableEdgeData;
};

export const CableEdge = memo(function CableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  selected,
  data,
}: PhysicalCableProps) {
  const { screenToFlowPosition } = useCanvas();
  const points = data?.cable?.points ?? [];
  const drag = useRef<{
    route: CablePoint[];
    index: number;
    horizontal: boolean;
  } | null>(null);
  const route = cableRoute(
    { x: sourceX, y: sourceY },
    { x: targetX, y: targetY },
    sourcePosition === "top",
    targetPosition === "top",
    points,
  );
  const path = roundedCablePath(route);
  const color =
    data?.cable?.color ??
    (data?.conductor === "ground"
      ? "#22a055"
      : data?.domain === "ac"
        ? data?.conductor === "negative"
          ? "#2563eb"
          : "#d97706"
        : data?.conductor === "negative"
          ? "#1e293b"
          : "#dc3545");
  const width = 2 + Math.sqrt(Number(data?.cable?.sizeMm2 ?? 2.5));
  const save = (next: typeof points, record = true) => {
    if (data?.readOnly || next.length > 50) return;
    const state = useEditor.getState();
    state.setProject(
      {
        ...state.project,
        edges: state.project.edges.map((e) =>
          e.id === id
            ? {
                ...e,
                cable: {
                  sizeMm2: "2.5",
                  ratedCurrentA: 20,
                  ...e.cable,
                  points: next,
                },
              }
            : e,
        ),
      },
      record,
    );
  };
  return (
    <g className={`physical-cable ${selected ? "is-selected" : ""}`}>
      <title>
        {data?.conductor} · {data?.cable?.sizeMm2 ?? "2.5"} mm² ·{" "}
        {data?.cable?.ratedCurrentA ?? 20} A — double-click to add a routing
        point; drag square grips to move cable sections
      </title>
      <g
        onDoubleClick={(event) => {
          if (data?.readOnly || points.length >= 50) return;
          event.stopPropagation();
          const point = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          });
          const anchors = route;
          let best = 0,
            distance = Infinity;
          for (let i = 0; i < anchors.length - 1; i++) {
            const a = anchors[i],
              b = anchors[i + 1],
              dx = b.x - a.x,
              dy = b.y - a.y;
            const t = Math.max(
              0,
              Math.min(
                1,
                ((point.x - a.x) * dx + (point.y - a.y) * dy) /
                  (dx * dx + dy * dy || 1),
              ),
            );
            const d = Math.hypot(
              point.x - a.x - t * dx,
              point.y - a.y - t * dy,
            );
            if (d < distance) {
              distance = d;
              best = i;
            }
          }
          save([
            ...route.slice(1, best + 1),
            point,
            ...route.slice(best + 1, -1),
          ]);
        }}
      >
        {selected && (
          <path
            d={path}
            fill="none"
            stroke="#1f8a8a"
            strokeWidth={width + 9}
            opacity={0.28}
          />
        )}
        <path
          id={id}
          className="cable-path"
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="cable-hit"
          d={path}
          fill="none"
          stroke="transparent"
          strokeWidth={20}
        />
      </g>
      {selected &&
        !data?.readOnly &&
        route.slice(1, -2).map((a, index) => {
          const routeIndex = index + 1,
            b = route[routeIndex + 1];
          const horizontal = a.y === b.y;
          if (Math.hypot(b.x - a.x, b.y - a.y) < 12) return null;
          return (
            <rect
              key={routeIndex}
              className="cable-segment-grip nodrag nopan"
              x={(a.x + b.x) / 2 - 5}
              y={(a.y + b.y) / 2 - 5}
              width={10}
              height={10}
              rx={2}
              fill="white"
              stroke={color}
              strokeWidth={1.5}
              style={{
                cursor: horizontal ? "ns-resize" : "ew-resize",
                pointerEvents: "all",
              }}
              onPointerDown={(event) => {
                event.stopPropagation();
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { route, index: routeIndex, horizontal };
                useEditor.getState().checkpoint();
              }}
              onPointerMove={(event) => {
                if (
                  !event.currentTarget.hasPointerCapture(event.pointerId) ||
                  !drag.current
                )
                  return;
                const point = screenToFlowPosition({
                  x: event.clientX,
                  y: event.clientY,
                });
                const {
                  route: original,
                  index: i,
                  horizontal: h,
                } = drag.current;
                const next = original.map((p) => ({ ...p }));
                const axis = h ? "y" : "x";
                next[i][axis] = next[i + 1][axis] =
                  Math.round(point[axis] / 8) * 8;
                save(next.slice(1, -1), false);
              }}
              onPointerUp={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                  event.currentTarget.releasePointerCapture(event.pointerId);
                drag.current = null;
              }}
              onPointerCancel={() => {
                drag.current = null;
              }}
            />
          );
        })}
      {[
        { x: sourceX, y: sourceY, top: sourcePosition === "top" },
        { x: targetX, y: targetY, top: targetPosition === "top" },
      ].map((point, index) => (
        <g
          key={index}
          className="cable-wire-marker"
          transform={`translate(${point.x}, ${point.y + (point.top ? -12 : 12)})`}
          pointerEvents="none"
        >
          <rect
            x={-9}
            y={-4}
            width={18}
            height={8}
            rx={1.5}
            fill="#e9c668"
            stroke="#b59647"
            strokeWidth={0.6}
          />
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={5}
            fontFamily="monospace"
            fill="#463d27"
          >
            {data?.wireLabel}
          </text>
        </g>
      ))}
      {data?.running && data.conductor !== "ground" && (
        <circle r={3} fill="#fff3a4" pointerEvents="none">
          <animateMotion dur="2.8s" repeatCount="indefinite" path={path} />
        </circle>
      )}
    </g>
  );
});
