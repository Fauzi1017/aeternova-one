export type Point = { x: number; y: number };
export type Viewport = Point & { zoom: number };
export const toWorld = (point: Point, viewport: Viewport): Point => ({
  x: (point.x - viewport.x) / viewport.zoom,
  y: (point.y - viewport.y) / viewport.zoom,
});
export function zoomAt(
  viewport: Viewport,
  point: Point,
  factor: number,
): Viewport {
  const zoom = Math.min(2.5, Math.max(0.15, viewport.zoom * factor));
  const world = toWorld(point, viewport);
  return { x: point.x - world.x * zoom, y: point.y - world.y * zoom, zoom };
}
export function fitViewport(
  nodes: { position: Point }[],
  width: number,
  height: number,
): Viewport {
  if (!nodes.length) return { x: 80, y: 80, zoom: 1 };
  const left = Math.min(...nodes.map((n) => n.position.x)),
    top = Math.min(...nodes.map((n) => n.position.y));
  const right = Math.max(...nodes.map((n) => n.position.x + 240)),
    bottom = Math.max(...nodes.map((n) => n.position.y + 260));
  const zoom = Math.min(
    1.4,
    Math.max(
      0.15,
      Math.min((width - 120) / (right - left), (height - 120) / (bottom - top)),
    ),
  );
  return {
    x: (width - (right - left) * zoom) / 2 - left * zoom,
    y: (height - (bottom - top) * zoom) / 2 - top * zoom,
    zoom,
  };
}
