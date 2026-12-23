"use client";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  fitViewport,
  toWorld,
  zoomAt,
  type Point,
  type Viewport,
} from "./geometry";
export type CanvasNode = { id: string; position: Point; selected?: boolean };
export type PortEndpoint = { nodeId: string; handle: string; position: Point };
export type CanvasTheme = {
  background: string;
  grid: string;
  accent: string;
  gridSize: number;
};
export const defaultCanvasTheme: CanvasTheme = {
  background: "#f6efe2",
  grid: "#d8cbb6",
  accent: "#1f9b98",
  gridSize: 20,
};
type CanvasContextValue = {
  screenToFlowPosition: (point: Point) => Point;
  fitView: () => void;
  beginPort: (port: PortEndpoint) => void;
  finishPort: (port: PortEndpoint) => void;
  activePort: PortEndpoint | null;
};
const Context = createContext<CanvasContextValue | null>(null);
export function useCanvas() {
  const context = useContext(Context);
  if (!context)
    throw new Error("Canvas components must be inside CanvasSurface");
  return context;
}
export type CanvasSurfaceProps = {
  nodes: CanvasNode[];
  renderNode: (node: CanvasNode) => ReactNode;
  renderEdges: () => ReactNode;
  onSelect: (id: string | null, additive?: boolean) => void;
  onMove: (positions: Record<string, Point>) => void;
  onDragStart: () => void;
  onConnect: (from: PortEndpoint, to: PortEndpoint) => void;
  onDelete: () => void;
  onDropComponent: (data: string, position: Point) => void;
  readOnly?: boolean;
  theme?: Partial<CanvasTheme>;
  children?: ReactNode;
};
export function CanvasSurface({
  nodes,
  renderNode,
  renderEdges,
  onSelect,
  onMove,
  onDragStart,
  onConnect,
  onDelete,
  onDropComponent,
  readOnly = false,
  theme: overrides,
  children,
}: CanvasSurfaceProps) {
  const theme = { ...defaultCanvasTheme, ...overrides };
  const root = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<Viewport>({ x: 80, y: 80, zoom: 1 });
  const [activePort, setActivePort] = useState<PortEndpoint | null>(null);
  const [pointer, setPointer] = useState<Point>({ x: 0, y: 0 });
  const [box, setBox] = useState<{ start: Point; end: Point } | null>(null);
  const space = useRef(false);
  const latest = useRef({ nodes, viewport });
  useLayoutEffect(() => {
    latest.current = { nodes, viewport };
  }, [nodes, viewport]);
  const gesture = useRef<{
    kind: "pan" | "move" | "box";
    start: Point;
    viewport: Viewport;
    positions: Record<string, Point>;
    moved: boolean;
  } | null>(null);
  const local = useCallback((point: Point) => {
    const bounds = root.current!.getBoundingClientRect();
    return { x: point.x - bounds.left, y: point.y - bounds.top };
  }, []);
  const screenToFlowPosition = useCallback(
    (point: Point) => toWorld(local(point), latest.current.viewport),
    [local],
  );
  const fitView = useCallback(() => {
    if (root.current)
      setViewport(
        fitViewport(
          latest.current.nodes,
          root.current.clientWidth,
          root.current.clientHeight,
        ),
      );
  }, []);
  const previousCount = useRef(0);
  useEffect(() => {
    if (
      (!previousCount.current && nodes.length) ||
      Math.abs(nodes.length - previousCount.current) > 1
    )
      fitView();
    previousCount.current = nodes.length;
  }, [nodes.length, fitView]);
  useEffect(() => {
    window.addEventListener("aeternova:fit", fitView);
    return () => window.removeEventListener("aeternova:fit", fitView);
  }, [fitView]);
  useEffect(() => {
    const el = root.current!;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const p = local({ x: event.clientX, y: event.clientY });
      setViewport((v) => zoomAt(v, p, Math.exp(-event.deltaY * 0.0015)));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [local]);
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (
        (event.target as HTMLElement).closest(
          "input,textarea,select,dialog,[contenteditable=true]",
        )
      )
        return;
      if (event.code === "Space") {
        space.current = true;
        event.preventDefault();
      }
      if (event.key === "Escape") {
        setActivePort(null);
        setBox(null);
      }
      if (event.key.toLowerCase() === "f" && !event.metaKey && !event.ctrlKey)
        fitView();
      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        !readOnly &&
        root.current?.contains(document.activeElement)
      ) {
        event.preventDefault();
        onDelete();
      }
    };
    const up = () => {
      space.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", up);
    };
  }, [fitView, onDelete, readOnly]);
  const start = (event: ReactPointerEvent, node?: CanvasNode) => {
    if (event.button !== 0 && event.button !== 1 && event.button !== 2) return;
    if (
      (event.target as HTMLElement).closest(
        "button,input,select,.nodrag,.canvas-edge,.canvas-controls,.canvas-customize",
      )
    )
      return;
    if (node && readOnly) {
      onSelect(node.id, event.shiftKey);
      return;
    }
    const pan = space.current || event.button !== 0;
    if (node && !pan) onSelect(node.id, event.shiftKey);
    root.current?.focus({ preventScroll: true });
    const positions = Object.fromEntries(
      (node
        ? nodes.filter((n) => n.id === node.id || (node.selected && n.selected))
        : []
      ).map((n) => [n.id, n.position]),
    );
    gesture.current = {
      kind: pan ? "pan" : node ? "move" : "box",
      start: { x: event.clientX, y: event.clientY },
      viewport,
      positions,
      moved: false,
    };
    if (!node && !pan) {
      const p = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      setBox({ start: p, end: p });
    }
    root.current?.setPointerCapture(event.pointerId);
    event.preventDefault();
    event.stopPropagation();
  };
  const finishPort = (port: PortEndpoint) => {
    if (readOnly) return;
    if (
      activePort &&
      (activePort.nodeId !== port.nodeId || activePort.handle !== port.handle)
    ) {
      onConnect(activePort, port);
      setActivePort(null);
    }
  };
  return (
    <Context.Provider
      value={{
        screenToFlowPosition,
        fitView,
        activePort,
        beginPort: (port) => {
          if (!readOnly) {
            setActivePort(port);
            setPointer(port.position);
          }
        },
        finishPort,
      }}
    >
      <div
        ref={root}
        className="aeternova-canvas"
        data-engine="aeternova"
        tabIndex={0}
        aria-label="Interactive energy design canvas"
        style={{
          backgroundColor: theme.background,
          backgroundImage: `linear-gradient(${theme.grid}66 1px, transparent 1px), linear-gradient(90deg, ${theme.grid}66 1px, transparent 1px)`,
          backgroundSize: `${theme.gridSize * viewport.zoom}px ${theme.gridSize * viewport.zoom}px`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`,
        }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => start(e)}
        onPointerMove={(event) => {
          const current = { x: event.clientX, y: event.clientY };
          if (activePort) setPointer(screenToFlowPosition(current));
          const g = gesture.current;
          if (!g) return;
          const dx = current.x - g.start.x,
            dy = current.y - g.start.y;
          if (!g.moved && Math.hypot(dx, dy) > 3) {
            g.moved = true;
            if (g.kind === "move") onDragStart();
          }
          if (!g.moved) return;
          if (g.kind === "pan")
            setViewport({
              ...g.viewport,
              x: g.viewport.x + dx,
              y: g.viewport.y + dy,
            });
          if (g.kind === "move")
            onMove(
              Object.fromEntries(
                Object.entries(g.positions).map(([id, p]) => [
                  id,
                  {
                    x:
                      Math.round(
                        (p.x + dx / g.viewport.zoom) / theme.gridSize,
                      ) * theme.gridSize,
                    y:
                      Math.round(
                        (p.y + dy / g.viewport.zoom) / theme.gridSize,
                      ) * theme.gridSize,
                  },
                ]),
              ),
            );
          if (g.kind === "box")
            setBox({
              start: toWorld(local(g.start), g.viewport),
              end: screenToFlowPosition(current),
            });
        }}
        onPointerUp={(event) => {
          const g = gesture.current;
          if (g?.kind === "box") {
            if (!event.shiftKey) onSelect(null);
            if (g.moved && box)
              nodes
                .filter(
                  (n) =>
                    n.position.x + 240 >= Math.min(box.start.x, box.end.x) &&
                    n.position.x <= Math.max(box.start.x, box.end.x) &&
                    n.position.y + 240 >= Math.min(box.start.y, box.end.y) &&
                    n.position.y <= Math.max(box.start.y, box.end.y),
                )
                .forEach((n) => onSelect(n.id, true));
          }
          gesture.current = null;
          setBox(null);
          if (root.current?.hasPointerCapture(event.pointerId))
            root.current.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => {
          gesture.current = null;
          setBox(null);
          setActivePort(null);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (!readOnly)
            onDropComponent(
              e.dataTransfer.getData("application/aeternova-component"),
              screenToFlowPosition({ x: e.clientX, y: e.clientY }),
            );
        }}
      >
        <div
          className="aeternova-world"
          style={{
            transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          }}
        >
          {nodes.map((node) => (
            <div
              key={node.id}
              className={`canvas-node ${node.selected ? "selected" : ""}`}
              data-id={node.id}
              style={{
                position: "absolute",
                left: node.position.x,
                top: node.position.y,
                width: 240,
              }}
              onPointerDown={(e) => start(e, node)}
            >
              {renderNode(node)}
            </div>
          ))}
          <svg className="aeternova-wires" aria-label="Cable connections">
            {renderEdges()}
            {activePort && (
              <path
                d={`M ${activePort.position.x} ${activePort.position.y} V ${(activePort.position.y + pointer.y) / 2} H ${pointer.x} V ${pointer.y}`}
                fill="none"
                stroke={theme.accent}
                strokeWidth={2}
                strokeDasharray="5 4"
              />
            )}
            {box && (
              <rect
                x={Math.min(box.start.x, box.end.x)}
                y={Math.min(box.start.y, box.end.y)}
                width={Math.abs(box.end.x - box.start.x)}
                height={Math.abs(box.end.y - box.start.y)}
                fill="#1f8a8a1a"
                stroke={theme.accent}
              />
            )}
          </svg>
        </div>
        <div className="canvas-controls">
          <button
            aria-label="Zoom in"
            onClick={() =>
              setViewport((v) =>
                zoomAt(
                  v,
                  {
                    x: root.current!.clientWidth / 2,
                    y: root.current!.clientHeight / 2,
                  },
                  1.2,
                ),
              )
            }
          >
            +
          </button>
          <button
            aria-label="Zoom out"
            onClick={() =>
              setViewport((v) =>
                zoomAt(
                  v,
                  {
                    x: root.current!.clientWidth / 2,
                    y: root.current!.clientHeight / 2,
                  },
                  1 / 1.2,
                ),
              )
            }
          >
            −
          </button>
          <button aria-label="Fit design" onClick={fitView}>
            Fit
          </button>
          <span aria-label="Zoom level">
            {Math.round(viewport.zoom * 100)}%
          </span>
        </div>
        {activePort && (
          <div className="canvas-connect-hint">
            Choose a matching terminal · Esc to cancel
          </div>
        )}
        {children}
      </div>
    </Context.Provider>
  );
}
