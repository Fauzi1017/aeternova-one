"use client";
import { useState } from "react";
import {
  autoDesign,
  type SimulationResult,
} from "@aeternova/simulation-engine";
import { Modal } from "./common";
import { exampleProject } from "../lib/example";
import { useEditor } from "../stores/editor";
export function AutoDesign({
  result,
  onClose,
}: {
  result: SimulationResult;
  onClose: () => void;
}) {
  const [input, setInput] = useState({
      monthlyKwh: Math.round(result.totals.loadKwh * 30) || 300,
      coverage: 0.8,
      backupHours: 2,
      roofPanels: 12,
      peakKw: result.peaks.loadKw || 2,
    }),
    [answer, setAnswer] = useState<ReturnType<typeof autoDesign> | null>(null),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState(false);
  return (
    <Modal title="Find your starting point" onClose={onClose}>
      <p>
        Use your current appliance demand or enter monthly consumption. This
        creates a preliminary example, not an installation design.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            setAnswer(autoDesign(input));
            setError("");
          } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid inputs");
          }
        }}
      >
        {[
          ["monthlyKwh", "Monthly consumption · kWh"],
          ["coverage", "Target solar coverage · 0–1"],
          ["backupHours", "Backup at peak load · hours"],
          ["roofPanels", "Available roof capacity · panels"],
          ["peakKw", "Peak / critical demand · kW"],
        ].map(([key, label]) => (
          <label className="form-field" key={key}>
            {label}
            <input
              required
              min={0}
              type="number"
              step="any"
              value={input[key as keyof typeof input]}
              onChange={(e) =>
                setInput({ ...input, [key]: Number(e.target.value) })
              }
            />
          </label>
        ))}
        <button className="button primary full">
          Calculate recommendation
        </button>
      </form>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      {answer && (
        <div className="auto-answer" role="status">
          <h3>
            {answer.panels} panels · {answer.pvKwp.toFixed(2)} kWp
          </h3>
          <p>
            {answer.inverterKw} kW inverter · {answer.batteryKwh} kWh storage
          </p>
          <p>
            Illustrative generation: {answer.dailyGeneration.toFixed(1)}{" "}
            kWh/day. Remaining grid energy: at least{" "}
            {answer.gridDependence.toFixed(1)} kWh/day before timing and storage
            constraints.
          </p>
          {answer.roofLimited && (
            <p className="error-message">
              Roof capacity limits your requested coverage.
            </p>
          )}
          <p className="panel-hint">{answer.assumption}</p>
          <label className="check-field">
            <input
              type="checkbox"
              checked={confirm}
              onChange={(e) => setConfirm(e.target.checked)}
            />
            Replace this canvas with a recommendation example (Undo restores
            it).
          </label>
          <button
            className="button full"
            disabled={
              !confirm || answer.panels === 0 || answer.inverterKw === 0
            }
            onClick={() => {
              const p = exampleProject();
              p.metadata.name = "Preliminary solar recommendation";
              p.nodes = p.nodes.map((n) =>
                n.type === "solar_panel"
                  ? { ...n, data: { ...n.data, quantity: answer.panels } }
                  : n.type === "hybrid_inverter"
                    ? {
                        ...n,
                        data: {
                          ...n.data,
                          ratedAcKw: answer.inverterKw,
                          maxPvKwp: Math.max(0.1, answer.pvKwp),
                        },
                      }
                    : n.type === "battery"
                      ? {
                          ...n,
                          data: {
                            ...n.data,
                            capacityKwh: Math.max(0.01, answer.batteryKwh),
                          },
                        }
                      : n,
              );
              if (answer.batteryKwh === 0) {
                p.nodes = p.nodes.filter((n) => n.type !== "battery");
                p.edges = p.edges.filter((e) => e.source !== "bat-1");
              }
              useEditor.getState().setProject(p);
              useEditor
                .getState()
                .notify(
                  "Recommendation added. Example appliances are illustrative; adjust them to your actual demand.",
                );
              onClose();
              setTimeout(
                () => window.dispatchEvent(new Event("aeternova:fit")),
                100,
              );
            }}
          >
            Use recommendation example
          </button>
        </div>
      )}
    </Modal>
  );
}
