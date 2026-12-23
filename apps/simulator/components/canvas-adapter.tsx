"use client";
import { useMemo, useState, useCallback } from "react";
import {
  CanvasSurface,
  type PortEndpoint,
  type Point,
} from "@aeternova/canvas";
import "@aeternova/canvas/styles.css";
import {
  library,
  connectionError,
  normalizeEdge,
  portsFor,
} from "@aeternova/component-catalog";
import type { ProjectDocument } from "@aeternova/schema";
import { simulate } from "@aeternova/simulation-engine";
import { useEditor } from "../stores/editor";
import { EnergyNode } from "./nodes/energy-node";
import { terminalLayout } from "./nodes/terminals";
import { CableEdge } from "./edges/cable-edge";

export function CanvasAdapter({ readOnly = false }: { readOnly?: boolean }) {
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const project = useEditor((s) => s.project),
    selected = useEditor((s) => s.selectedIds),
    running = useEditor((s) => s.running),
    timeIndex = useEditor((s) => s.timeIndex);
  const [readOnlyPreferences, setReadOnlyPreferences] = useState<NonNullable<
    ProjectDocument["settings"]["canvas"]
  > | null>(null);
  const preferences = (readOnly ? readOnlyPreferences : null) ??
    project.settings.canvas ?? {
      renderMode: "3d" as const,
      angle: 18,
      gridSize: 20 as const,
      background: "#f6efe2",
    };
  const { renderMode, angle, gridSize, background } = preferences;
  const customize = (patch: Partial<typeof preferences>) => {
    if (readOnly) {
      setReadOnlyPreferences({ ...preferences, ...patch });
      return;
    }
    const state = useEditor.getState();
    state.setProject(
      {
        ...state.project,
        settings: {
          ...state.project.settings,
          canvas: { ...preferences, ...patch },
        },
      },
      false,
    );
  };
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const onWebGLUnavailable = useCallback(() => setWebglUnavailable(true), []);
  const effectiveMode = webglUnavailable ? "2d" : renderMode;
  const simulation = useMemo(() => simulate(project), [project]);
  const step = simulation.steps[timeIndex];
  const edges = useMemo(
    () => project.edges.map((e) => normalizeEdge(project.nodes, e)),
    [project],
  );
  const layouts = useMemo(
    () =>
      new Map(
        project.nodes.map((n) => [
          n.id,
          terminalLayout(n, effectiveMode, angle),
        ]),
      ),
    [project.nodes, effectiveMode, angle],
  );
  const connect = (from: PortEndpoint, to: PortEndpoint) => {
    if (readOnly) return;
    let edge = {
      source: from.nodeId,
      target: to.nodeId,
      sourceHandle: from.handle,
      targetHandle: to.handle,
    };
    const fromNode = project.nodes.find((n) => n.id === from.nodeId),
      toNode = project.nodes.find((n) => n.id === to.nodeId);
    if (!fromNode || !toNode) return;
    const a = portsFor(fromNode).find((p) => p.id === from.handle),
      b = portsFor(toNode).find((p) => p.id === to.handle);
    if (a?.direction === "input" || b?.direction === "output")
      edge = {
        source: to.nodeId,
        target: from.nodeId,
        sourceHandle: to.handle,
        targetHandle: from.handle,
      };
    const error = connectionError(project.nodes, { ...edge, id: "check" });
    if (error) {
      useEditor.getState().notify(error);
      return;
    }
    useEditor.getState().connect(edge);
  };
  const move = (positions: Record<string, Point>) => {
    const state = useEditor.getState();
    state.setProject(
      {
        ...state.project,
        nodes: state.project.nodes.map((n) =>
          positions[n.id] ? { ...n, position: positions[n.id] } : n,
        ),
      },
      false,
    );
  };
  return (
    <div className="canvas-region" aria-label="Solar system design canvas">
      <CanvasSurface
        nodes={project.nodes.map((n) => ({
          ...n,
          selected: selected.includes(n.id),
        }))}
        readOnly={readOnly}
        theme={{ gridSize, background }}
        onSelect={(id, additive) => {
          useEditor.getState().select(id, additive);
          setSelectedEdge(null);
        }}
        onMove={move}
        onDragStart={() => useEditor.getState().checkpoint()}
        onConnect={connect}
        onDelete={() => {
          const state = useEditor.getState();
          if (selectedEdge) {
            state.setProject({
              ...state.project,
              edges: state.project.edges.filter((e) => e.id !== selectedEdge),
            });
            setSelectedEdge(null);
          } else state.remove(state.selectedIds);
        }}
        onDropComponent={(raw, position) => {
          if (/^\d+$/.test(raw) && library[Number(raw)])
            useEditor.getState().add(library[Number(raw)], position);
        }}
        renderNode={(node) => {
          const n = project.nodes.find((n) => n.id === node.id)!;
          return (
            <EnergyNode
              selected={node.selected}
              data={{
                component: n,
                edges,
                readOnly,
                power: step.devices[n.id],
                inverter: step.inverters[n.id],
                renderMode: effectiveMode,
                angle,
                onWebGLUnavailable,
              }}
            />
          );
        }}
        renderEdges={() =>
          edges.map((edge, index) => {
            const source = project.nodes.find((n) => n.id === edge.source),
              target = project.nodes.find((n) => n.id === edge.target);
            const from = layouts
                .get(edge.source)
                ?.find((p) => p.id === edge.sourceHandle),
              to = layouts
                .get(edge.target)
                ?.find((p) => p.id === edge.targetHandle);
            if (!source || !target || !from || !to) return null;
            const load = step.devices[edge.target] || step.devices[edge.source];
            return (
              <g
                key={edge.id}
                className="canvas-edge"
                data-id={edge.id}
                onPointerDown={(event) => {
                  event.stopPropagation();
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedEdge(edge.id);
                  (
                    event.currentTarget.closest(
                      ".aeternova-canvas",
                    ) as HTMLElement
                  )?.focus({ preventScroll: true });
                }}
              >
                <CableEdge
                  id={edge.id}
                  sourceX={source.position.x + from.x}
                  sourceY={source.position.y + from.y}
                  targetX={target.position.x + to.x}
                  targetY={target.position.y + to.y}
                  sourcePosition={from.position}
                  targetPosition={to.position}
                  selected={selectedEdge === edge.id}
                  data={{
                    domain: from.domain,
                    conductor: from.conductor ?? "positive",
                    cable: edge.cable,
                    wireLabel: `W${String(index + 1).padStart(2, "0")}`,
                    readOnly,
                    running:
                      running &&
                      source.data.closed !== false &&
                      target.data.closed !== false &&
                      (!load || load.suppliedW > 0),
                  }}
                />
              </g>
            );
          })
        }
      >
        <div className="canvas-customize">
          <div className="canvas-view-modes" aria-label="Component rendering">
            <button
              aria-pressed={effectiveMode === "3d"}
              disabled={webglUnavailable}
              onClick={() => customize({ renderMode: "3d" })}
            >
              3D components
            </button>
            <button
              aria-pressed={effectiveMode === "2d"}
              onClick={() => customize({ renderMode: "2d" })}
            >
              2D artwork
            </button>
          </div>
          {webglUnavailable && (
            <span className="canvas-renderer-note" role="status">
              WebGL unavailable · 2D artwork active
            </span>
          )}
          <details>
            <summary>Canvas settings</summary>
            <div className="canvas-settings-fields">
              <label>
                Model angle
                <input
                  aria-label="Model angle"
                  type="range"
                  min="-40"
                  max="40"
                  step="2"
                  value={angle}
                  disabled={renderMode !== "3d"}
                  onChange={(e) => customize({ angle: Number(e.target.value) })}
                />
              </label>
              <label>
                Snap grid
                <select
                  aria-label="Snap grid"
                  value={gridSize}
                  onChange={(e) =>
                    customize({
                      gridSize: Number(e.target.value) as 8 | 20 | 40,
                    })
                  }
                >
                  <option value="8">8 px</option>
                  <option value="20">20 px</option>
                  <option value="40">40 px</option>
                </select>
              </label>
              <label>
                Canvas color
                <input
                  type="color"
                  aria-label="Canvas color"
                  value={background}
                  onChange={(e) => customize({ background: e.target.value })}
                />
              </label>
            </div>
          </details>
        </div>
        {project.nodes.length === 0 && (
          <div className="canvas-empty">
            <span>YOUR CANVAS. YOUR POSSIBILITIES.</span>
            <h2>
              Every good system
              <br />
              starts with a connection.
            </h2>
            <p>Drag a component from the library, or click + to add it.</p>
          </div>
        )}
        <div className="pin-legend" aria-hidden="true">
          <span>
            <i className="pin-dot dc-pos" /> DC +
          </span>
          <span>
            <i className="pin-dot dc-neg" /> DC −
          </span>
          <span>
            <i className="pin-dot ac-line" /> AC L
          </span>
          <span>
            <i className="pin-dot ac-neutral" /> AC N
          </span>
          <span>
            <i className="pin-dot earth" /> PE
          </span>
        </div>
        <div className="canvas-engine-caption">
          AETERNOVA 3D CANVAS{" "}
          <span>Scroll to zoom · Space + drag to pan · F to fit</span>
        </div>
      </CanvasSurface>
    </div>
  );
}
