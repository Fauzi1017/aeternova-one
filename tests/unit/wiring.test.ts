import { describe, expect, it } from "vitest";
import {
  portsFor,
  connectionError,
  normalizeEdge,
  portOccupied,
} from "../../packages/component-catalog/src/index";
import { projectSchema } from "../../packages/schema/src/index";
import demo from "../../docs/simulator/CUSTOM_NODE_EXAMPLE.json";
import { useEditor } from "../../apps/simulator/stores/editor";

describe("single-conductor wiring", () => {
  it("keeps conductor identity and cable configuration through serialization", () => {
    const project = projectSchema.parse(demo);
    const edge = project.edges[0];
    edge.cable = {
      color: "#7856ab",
      sizeMm2: "6",
      ratedCurrentA: 32,
      points: [{ x: 100, y: 200 }],
    };
    expect(
      projectSchema.parse(JSON.parse(JSON.stringify(project))).edges[0].cable,
    ).toEqual(edge.cable);
    const source = project.nodes.find((n) => n.id === edge.source)!;
    expect(new Set(portsFor(source).map((p) => p.id)).size).toBe(
      portsFor(source).length,
    );
    const normalized = normalizeEdge(project.nodes, edge);
    expect(
      connectionError(project.nodes, {
        ...normalized,
        targetHandle: `${normalized.targetHandle}:negative`,
      }),
    ).toMatch(/matching conductors/);
  });
  it("rejects a second connection on either endpoint and allows a separate conductor", () => {
    const project = projectSchema.parse(demo);
    const edge = normalizeEdge(project.nodes, project.edges[0]);
    useEditor.setState({
      project: { ...project, edges: [edge] },
      past: [],
      future: [],
    });
    useEditor.getState().connect(edge);
    expect(useEditor.getState().project.edges).toHaveLength(1);
    expect(useEditor.getState().notice).toMatch(/one cable/);
    expect(portOccupied([edge], edge.target, edge.targetHandle)).toBe(true);
    useEditor.getState().connect({
      ...edge,
      sourceHandle: `${edge.sourceHandle}:negative`,
      targetHandle: `${edge.targetHandle}:negative`,
    });
    expect(useEditor.getState().project.edges).toHaveLength(2);
    useEditor.getState().undo();
    expect(useEditor.getState().project.edges).toHaveLength(1);
  });
});
