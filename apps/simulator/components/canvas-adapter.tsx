"use client";
import { useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  type Connection,
  applyNodeChanges,
  applyEdgeChanges,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { library, connectionError } from "@aeternova/component-catalog";
import { useEditor } from "../stores/editor";
import { EnergyNode } from "./nodes/energy-node";
import { simulate } from "@aeternova/simulation-engine";
import { CableEdge } from "./edges/cable-edge";
import { portsFor } from "@aeternova/component-catalog";
import { normalizeEdge } from "@aeternova/component-catalog";
const nodeTypes = { energy: EnergyNode };
const edgeTypes = { cable: CableEdge };
function Canvas({ readOnly }: { readOnly: boolean }) {
  const project = useEditor((s) => s.project),
    selected = useEditor((s) => s.selectedIds),
    running = useEditor((s) => s.running),
    timeIndex = useEditor((s) => s.timeIndex);
  const simulation = useMemo(() => simulate(project), [project]);
  const step = simulation.steps[timeIndex];
  const edges = useMemo(
    () => project.edges.map((e) => normalizeEdge(project.nodes, e)),
    [project],
  );
  const { screenToFlowPosition, fitView } = useReactFlow();
  const nodes = useMemo(
    () =>
      project.nodes.map((n) => ({
        id: n.id,
        type: "energy",
        position: n.position,
        data: {
          component: n,
          edges,
          readOnly,
          power: step.devices[n.id],
          inverter: step.inverters[n.id],
        },
        selected: selected.includes(n.id),
      })),
    [project.nodes, selected, edges, readOnly, step],
  );
  const onConnect = useCallback(
    (c: Connection) => {
      if (readOnly) return;
      useEditor.getState().connect({
        source: c.source,
        target: c.target,
        sourceHandle: c.sourceHandle || undefined,
        targetHandle: c.targetHandle || undefined,
      });
    },
    [readOnly],
  );
  useEffect(() => {
    const fit = () => {
      void fitView({ padding: 0.2, duration: 200 });
    };
    window.addEventListener("aeternova:fit", fit);
    return () => window.removeEventListener("aeternova:fit", fit);
  }, [fitView]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select,dialog"))
        return;
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === "f"
      ) {
        e.preventDefault();
        void fitView({ padding: 0.2 });
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [fitView]);
  return (
    <div className="canvas-region" aria-label="Solar system design canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges.map((e) => {
          const source = project.nodes.find((n) => n.id === e.source);
          const target = project.nodes.find((n) => n.id === e.target);
          const domain = source
            ? portsFor(source).find((p) => p.id === e.sourceHandle)?.domain ||
              "ac"
            : "ac";
          const open =
            source?.data.closed === false || target?.data.closed === false;
          const load = step.devices[e.target] || step.devices[e.source];
          return {
            ...e,
            type: "cable",
            data: {
              domain,
              running: running && !open && (!load || load.suppliedW > 0),
            },
          };
        })}
        edgeTypes={edgeTypes}
        connectionLineStyle={{
          stroke: "#647780",
          strokeWidth: 4,
          strokeLinecap: "round",
        }}
        nodeTypes={nodeTypes}
        onNodesChange={(changes) => {
          const selection = changes.filter((c) => c.type === "select");
          if (selection.length) {
            const ids = new Set(useEditor.getState().selectedIds);
            for (const c of selection) {
              if (c.selected) ids.add(c.id);
              else ids.delete(c.id);
            }
            useEditor.setState({
              selectedIds: [...ids],
              selectedId: [...ids].at(-1) || null,
            });
          }
          if (readOnly) return;
          const remove = changes
            .filter((c) => c.type === "remove")
            .map((c) => c.id);
          if (remove.length) {
            useEditor.getState().remove(remove);
            return;
          }
          const positions = changes.filter((c) => c.type === "position");
          if (positions.length) {
            const next = applyNodeChanges(positions, nodes);
            useEditor.getState().setProject(
              {
                ...project,
                nodes: project.nodes.map((n) => ({
                  ...n,
                  position:
                    next.find((x) => x.id === n.id)?.position || n.position,
                })),
              },
              false,
            );
          }
        }}
        onEdgesChange={(changes) => {
          if (readOnly) return;
          const removals = changes.filter((c) => c.type === "remove");
          if (removals.length)
            useEditor.getState().setProject({
              ...project,
              edges: applyEdgeChanges(removals, project.edges),
            });
        }}
        onNodeDragStart={() => {
          if (!readOnly) useEditor.getState().checkpoint();
        }}
        onNodeClick={(event, node) =>
          useEditor.getState().select(node.id, event.shiftKey)
        }
        onPaneClick={() => useEditor.getState().select(null)}
        onConnect={onConnect}
        isValidConnection={(c) =>
          !readOnly &&
          !connectionError(project.nodes, {
            id: "check",
            source: c.source,
            target: c.target,
            sourceHandle: c.sourceHandle || undefined,
            targetHandle: c.targetHandle || undefined,
          })
        }
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (readOnly) return;
          const raw = e.dataTransfer.getData("application/aeternova-component");
          if (!/^\d+$/.test(raw)) return;
          const index = Number(raw);
          const def = library[index];
          if (def)
            useEditor
              .getState()
              .add(def, screenToFlowPosition({ x: e.clientX, y: e.clientY }));
        }}
        nodesDraggable={!readOnly}
        nodesConnectable={!readOnly}
        elementsSelectable
        deleteKeyCode={readOnly ? null : ["Backspace", "Delete"]}
        selectionOnDrag
        panOnDrag={[1, 2]}
        panActivationKeyCode="Space"
        multiSelectionKeyCode="Shift"
        snapToGrid
        snapGrid={[20, 20]}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: false }}
      >
        <Background color="#cad7cd" gap={24} size={1} />
        <Controls showInteractive={!readOnly} />
        <MiniMap pannable zoomable nodeColor="#d9e6d0" maskColor="#f2f5f1b0" />
      </ReactFlow>
      {project.nodes.length === 0 && (
        <div className="canvas-empty">
          <span>YOUR CANVAS. YOUR POSSIBILITIES.</span>
          <h2>
            Every good system
            <br />
            starts with a connection.
          </h2>
          <p>
            Drag a component from the library, or click + to add it.
            <br />
            Start with solar, an inverter, and the loads you want to power.
          </p>
        </div>
      )}
      <div className="cable-legend" aria-label="Cable colors">
        <span>
          <i className="legend-dc" />
          DC + / −
        </span>
        <span>
          <i className="legend-ac" />
          AC pair
        </span>
        <span className="cable-legend-note">
          {running ? "⚡ Simulation running" : "Run simulation to animate"}
        </span>
      </div>
      <div className="canvas-caption">
        CONCEPTUAL ENERGY MODEL <span>15-MIN RESOLUTION</span>
      </div>
    </div>
  );
}
export function CanvasAdapter({ readOnly = false }: { readOnly?: boolean }) {
  return (
    <ReactFlowProvider>
      <Canvas readOnly={readOnly} />
    </ReactFlowProvider>
  );
}
