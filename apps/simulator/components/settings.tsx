"use client";
import { useState } from "react";
import { projectSchema } from "@aeternova/schema";
import { useEditor } from "../stores/editor";
import { Modal } from "./common";
export function Settings({ onClose }: { onClose: () => void }) {
  const project = useEditor((s) => s.project);
  const [draft, setDraft] = useState(project.settings),
    [error, setError] = useState("");
  return (
    <Modal title="Simulation assumptions" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const p = {
            ...project,
            settings: draft,
            nodes: project.nodes.map((n) =>
              n.type === "grid"
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      tariffPerKwh: draft.tariffPerKwh,
                      exportEnabled: draft.exportEnabled,
                      exportRatePerKwh: draft.exportRatePerKwh,
                    },
                  }
                : n,
            ),
          };
          const r = projectSchema.safeParse(p);
          if (!r.success) {
            setError(r.error.issues.map((i) => i.message).join("; "));
            return;
          }
          useEditor.getState().setProject(r.data);
          onClose();
        }}
      >
        <label className="form-field">
          Simulation date · Asia/Jakarta
          <input
            type="date"
            required
            value={draft.simulationDate}
            onChange={(e) =>
              setDraft({ ...draft, simulationDate: e.target.value })
            }
          />
        </label>
        {[
          ["tariffPerKwh", "Import tariff · IDR/kWh"],
          ["exportRatePerKwh", "Export credit · IDR/kWh"],
          ["cellTemperatureC", "Cell temperature · °C"],
          ["irradianceScale", "Irradiance multiplier · 0–1.5"],
        ].map(([key, label]) => (
          <label className="form-field" key={key}>
            {label}
            <input
              type="number"
              required
              step="any"
              value={String(draft[key as keyof typeof draft])}
              onChange={(e) =>
                setDraft({ ...draft, [key]: Number(e.target.value) })
              }
            />
          </label>
        ))}
        <label className="check-field">
          <input
            type="checkbox"
            checked={draft.gridEnabled}
            onChange={(e) =>
              setDraft({ ...draft, gridEnabled: e.target.checked })
            }
          />
          Grid available
        </label>
        <label className="check-field">
          <input
            type="checkbox"
            checked={draft.exportEnabled}
            onChange={(e) =>
              setDraft({ ...draft, exportEnabled: e.target.checked })
            }
          />
          Allow export to a connected grid
        </label>
        <p className="panel-hint">
          Uses the document’s illustrative clear-day curve, not live weather.
          Date controls appliance weekdays; it does not change solar position.
          Tariff 1,444 IDR/kWh is an editable example, not a verified current
          PLN tariff. Export compensation is zero by default.
        </p>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <button className="button primary full">Apply assumptions</button>
      </form>
    </Modal>
  );
}
