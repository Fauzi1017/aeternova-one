"use client";
import { create } from "zustand";
import {
  emptyProject,
  projectSchema,
  type ProjectDocument,
  type ProjectNode,
  type ProjectEdge,
} from "@aeternova/schema";
import {
  connectionError,
  normalizeEdge,
  portOccupied,
  type Definition,
} from "@aeternova/component-catalog";
type State = {
  project: ProjectDocument;
  selectedId: string | null;
  selectedIds: string[];
  past: ProjectDocument[];
  future: ProjectDocument[];
  running: boolean;
  timeIndex: number;
  notice: string;
  dirty: boolean;
  setProject: (p: ProjectDocument, record?: boolean) => void;
  select: (id: string | null, additive?: boolean) => void;
  add: (d: Definition, position?: { x: number; y: number }) => void;
  updateNode: (id: string, data: Record<string, unknown>) => void;
  remove: (ids: string[]) => void;
  duplicate: (ids: string[]) => void;
  connect: (e: Omit<ProjectEdge, "id">) => void;
  undo: () => void;
  redo: () => void;
  checkpoint: () => void;
  setRunning: (v: boolean) => void;
  setTime: (v: number) => void;
  notify: (s: string) => void;
};
export const useEditor = create<State>((set, get) => ({
  project: emptyProject(),
  selectedId: null,
  selectedIds: [],
  past: [],
  future: [],
  running: false,
  timeIndex: 48,
  notice: "",
  dirty: false,
  setProject: (p, record = true) => {
    const valid = projectSchema.parse(p);
    set((s) => ({
      project: valid,
      dirty: true,
      ...(record
        ? { past: [...s.past.slice(-49), s.project], future: [] }
        : {}),
    }));
  },
  select: (id, additive = false) =>
    set((s) => ({
      selectedId: id,
      selectedIds: id
        ? additive
          ? [...new Set([...s.selectedIds, id])]
          : [id]
        : [],
    })),
  add: (d, position) => {
    const p = get().project;
    if (p.nodes.length >= 150) {
      set({ notice: "This design has reached the 150-component limit." });
      return;
    }
    const n: ProjectNode = {
      id: crypto.randomUUID(),
      type: d.type,
      position: position || {
        x: 100 + (p.nodes.length % 3) * 300,
        y: 80 + Math.floor(p.nodes.length / 3) * 330,
      },
      data: structuredClone(d.defaults),
    };
    get().setProject({ ...p, nodes: [...p.nodes, n] });
    set({ selectedId: n.id, selectedIds: [n.id] });
  },
  updateNode: (id, data) => {
    const p = get().project;
    get().setProject({
      ...p,
      nodes: p.nodes.map((n) => (n.id === id ? { ...n, data } : n)),
    });
  },
  remove: (ids) => {
    const p = get().project;
    get().setProject({
      ...p,
      nodes: p.nodes.filter((n) => !ids.includes(n.id)),
      edges: p.edges.filter(
        (e) => !ids.includes(e.source) && !ids.includes(e.target),
      ),
    });
    set({ selectedId: null, selectedIds: [] });
  },
  duplicate: (ids) => {
    const p = get().project;
    const selected = p.nodes.filter((n) => ids.includes(n.id));
    if (p.nodes.length + selected.length > 150) {
      set({ notice: "The design cannot exceed 150 components." });
      return;
    }
    const map = new Map(selected.map((n) => [n.id, crypto.randomUUID()]));
    const nodes = selected.map((n) => ({
      ...n,
      id: map.get(n.id)!,
      position: { x: n.position.x + 45, y: n.position.y + 45 },
      data: { ...n.data, name: `${n.data.name} copy` },
    }));
    const edges = p.edges
      .filter((e) => map.has(e.source) && map.has(e.target))
      .map((e) => ({
        ...e,
        id: crypto.randomUUID(),
        source: map.get(e.source)!,
        target: map.get(e.target)!,
      }));
    get().setProject({
      ...p,
      nodes: [...p.nodes, ...nodes],
      edges: [...p.edges, ...edges],
    });
  },
  connect: (edge) => {
    const p = get().project;
    if (p.edges.length >= 300) {
      set({ notice: "The design cannot exceed 300 connections." });
      return;
    }
    const e = normalizeEdge(p.nodes, { ...edge, id: crypto.randomUUID() });
    const error = connectionError(p.nodes, e);
    if (error) {
      set({ notice: error });
      return;
    }
    const existing = p.edges.map((x) => normalizeEdge(p.nodes, x));
    if (
      portOccupied(existing, e.source, e.sourceHandle) ||
      portOccupied(existing, e.target, e.targetHandle)
    ) {
      set({
        notice:
          "Each terminal accepts one cable. Use a bus for additional connections.",
      });
      return;
    }
    get().setProject({ ...p, edges: [...p.edges, e] });
    set({ notice: "Connection added." });
  },
  undo: () => {
    const s = get();
    if (!s.past.length) return;
    set({
      project: s.past[s.past.length - 1],
      past: s.past.slice(0, -1),
      future: [s.project, ...s.future],
      selectedId: null,
      selectedIds: [],
      dirty: true,
    });
  },
  redo: () => {
    const s = get();
    if (!s.future.length) return;
    set({
      project: s.future[0],
      past: [...s.past, s.project],
      future: s.future.slice(1),
      selectedId: null,
      selectedIds: [],
      dirty: true,
    });
  },
  checkpoint: () =>
    set((s) => ({ past: [...s.past.slice(-49), s.project], future: [] })),
  setRunning: (v) => set({ running: v }),
  setTime: (v) => set({ timeIndex: Math.min(95, Math.max(0, v)) }),
  notify: (notice) => set({ notice }),
}));
