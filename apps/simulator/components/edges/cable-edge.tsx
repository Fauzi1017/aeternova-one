"use client";

import { memo } from "react";
import {
  BaseEdge,
  getBezierPath,
  type Edge,
  type EdgeProps,
} from "@xyflow/react";

export type CableEdgeData = {
  domain: "ac" | "dc" | "pv" | "battery";
  running: boolean;
};
export type PhysicalCableEdge = Edge<CableEdgeData, "cable">;

/** One logical connection remains a paired cable, preserving saved projects. */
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
}: EdgeProps<PhysicalCableEdge>) {
  const [path] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    curvature: 0.35,
  });
  const ac = data?.domain === "ac";
  const colors = ac ? ["#e8b923", "#287cde"] : ["#e65346", "#303743"];
  return (
    <g className={`physical-cable ${selected ? "is-selected" : ""}`}>
      <title>
        {ac ? "AC · yellow / blue" : "DC · red / black"} — paired cable
        {data?.running ? " · simulation playback" : ""}
      </title>
      <BaseEdge
        id={id}
        path={path}
        interactionWidth={24}
        style={{ stroke: "transparent", strokeWidth: 16 }}
      />
      <g
        className="cable-art"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        pointerEvents="none"
      >
        {selected && (
          <path d={path} stroke="#3d997a" strokeWidth={18} opacity={0.25} />
        )}
        <path
          className="cable-shadow"
          d={path}
          stroke="#22313a"
          strokeWidth={11}
          opacity={0.14}
          transform="translate(0 3)"
        />
        {colors.map((color, i) => (
          <g key={color} transform={`translate(${i ? 2.6 : -2.6} 0)`}>
            <path
              d={path}
              stroke={
                i && !ac
                  ? "#151c25"
                  : ac && !i
                    ? "#947015"
                    : ac
                      ? "#164d94"
                      : "#983128"
              }
              strokeWidth={5.6}
            />
            <path
              className="cable-insulation"
              d={path}
              stroke={color}
              strokeWidth={4}
            />
            <path
              d={path}
              stroke="#fff"
              strokeWidth={0.8}
              opacity={i && !ac ? 0.2 : 0.4}
              transform="translate(-.65 -.6)"
            />
          </g>
        ))}
        {[
          { x: sourceX, y: sourceY },
          { x: targetX, y: targetY },
        ].map((point, i) => (
          <g key={i} transform={`translate(${point.x} ${point.y})`}>
            <circle r="5" fill="#53616b" stroke="#dae2e5" strokeWidth="1.3" />
            <circle r="2" fill="#c8a66b" stroke="none" />
          </g>
        ))}
      </g>
      {data?.running && (
        <g className="cable-flow" pointerEvents="none" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <g key={index} className="cable-lightning">
              <animateMotion
                dur="2.8s"
                begin={`${(-index * 2.8) / 3}s`}
                repeatCount="indefinite"
                path={path}
              />
              <path
                d="M2-9 -6 1h5l-2 8L7-2H1Z"
                fill="#fff3a4"
                stroke="#80531b"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </g>
      )}
    </g>
  );
});
