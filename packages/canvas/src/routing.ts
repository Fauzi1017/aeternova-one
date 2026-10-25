export type CablePoint = { x: number; y: number };

/** Orthogonal runs with a short lead leaving each device terminal. */
export function cableRoute(
  source: CablePoint,
  target: CablePoint,
  sourceTop: boolean,
  targetTop: boolean,
  points: CablePoint[] = [],
) {
  const start = { x: source.x, y: source.y + (sourceTop ? -24 : 24) };
  const end = { x: target.x, y: target.y + (targetTop ? -24 : 24) };
  const stops = points.length
    ? [source, ...points, target]
    : [
        source,
        start,
        { x: (source.x + target.x) / 2, y: start.y },
        { x: (source.x + target.x) / 2, y: end.y },
        end,
        target,
      ];
  const route: CablePoint[] = [stops[0]];
  for (const point of stops.slice(1)) {
    const previous = route[route.length - 1];
    if (previous.x !== point.x && previous.y !== point.y)
      route.push({ x: point.x, y: previous.y });
    if (previous.x !== point.x || previous.y !== point.y) route.push(point);
  }
  return route;
}

export function roundedCablePath(points: CablePoint[], radius = 5) {
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1],
      b = points[i],
      c = points[i + 1];
    const before = Math.hypot(b.x - a.x, b.y - a.y),
      after = Math.hypot(c.x - b.x, c.y - b.y);
    const r = Math.min(radius, before / 2, after / 2);
    if (!r) continue;
    path += ` L ${b.x + ((a.x - b.x) * r) / before} ${b.y + ((a.y - b.y) * r) / before} Q ${b.x} ${b.y} ${b.x + ((c.x - b.x) * r) / after} ${b.y + ((c.y - b.y) * r) / after}`;
  }
  const last = points[points.length - 1];
  return `${path} L ${last.x} ${last.y}`;
}
