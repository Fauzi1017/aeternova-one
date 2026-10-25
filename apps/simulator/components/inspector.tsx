"use client";
import { useState } from "react";
import { Copy, Trash2, Link2 } from "lucide-react";
import {
  dataSchemas,
  numeric,
  type ProjectNode,
  type Schedule,
} from "@aeternova/schema";
import { getDefinition, portsFor } from "@aeternova/component-catalog";
import { useEditor } from "../stores/editor";
const labels: Record<string, [string, string]> = {
  quantity: ["Quantity", "units"],
  ratedPowerW: ["Panel rating", "W"],
  efficiency: ["Efficiency", "fraction"],
  temperatureCoefficient: ["Temp. coefficient", "/°C"],
  shadingFactor: ["Unshaded fraction", "0–1"],
  tiltDeg: ["Tilt", "°"],
  azimuthDeg: ["Azimuth", "°"],
  voltageV: ["Voltage", "V"],
  ratedAcKw: ["Rated AC power", "kW"],
  maxPvKwp: ["Maximum PV", "kWp"],
  maxChargeKw: ["Charge limit", "kW"],
  maxDischargeKw: ["Discharge limit", "kW"],
  capacityKwh: ["Battery capacity", "kWh"],
  initialSoc: ["Initial SOC", "0–1"],
  minSoc: ["Minimum SOC", "0–1"],
  chargeEfficiency: ["Charge efficiency", "0–1"],
  dischargeEfficiency: ["Discharge efficiency", "0–1"],
  tariffPerKwh: ["Import tariff", "IDR/kWh"],
  exportRatePerKwh: ["Export credit", "IDR/kWh"],
  temperatureC: ["Temperature setpoint", "°C"],
  runningWatts: ["Running power", "W"],
  standbyWatts: ["Standby power", "W"],
  dutyCycle: ["Duty cycle", "0–1"],
  ratedCurrentA: ["Rated current", "A"],
};
const advanced = new Set([
  "temperatureCoefficient",
  "efficiency",
  "tiltDeg",
  "azimuthDeg",
  "voltageV",
  "chargeEfficiency",
  "dischargeEfficiency",
  "standbyWatts",
  "ratedCurrentA",
]);
function NodeForm({
  node,
  readOnly,
}: {
  node: ProjectNode;
  readOnly: boolean;
}) {
  const [draft, setDraft] = useState(node.data),
    [error, setError] = useState("");
  const apply = () => {
    const r = dataSchemas[node.type].safeParse(draft);
    if (!r.success) {
      setError(
        r.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; "),
      );
      return;
    }
    useEditor.getState().updateNode(node.id, r.data as Record<string, unknown>);
    if (node.type === "grid") {
      const p = useEditor.getState().project;
      useEditor.getState().setProject({
        ...p,
        settings: {
          ...p.settings,
          tariffPerKwh: Number(draft.tariffPerKwh),
          exportEnabled: Boolean(draft.exportEnabled),
          exportRatePerKwh: Number(draft.exportRatePerKwh),
        },
      });
    }
    setError("");
  };
  const fields = Object.entries(draft).filter(
    ([key, value]) => typeof value === "number" && labels[key],
  );
  const render = ([key, value]: [string, unknown]) => (
    <label className="inspector-field" key={key}>
      <span>{labels[key][0]}</span>
      <span className="unit-input">
        <input
          type="number"
          step="any"
          value={String(value)}
          disabled={readOnly}
          onChange={(e) =>
            setDraft({
              ...draft,
              [key]: e.target.value === "" ? "" : Number(e.target.value),
            })
          }
        />
        <small>
          {key === "efficiency" && node.type.startsWith("solar")
            ? "%"
            : labels[key][1]}
        </small>
      </span>
    </label>
  );
  const schedule = draft.schedule as Schedule | undefined;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      <label className="inspector-field">
        <span>Component name</span>
        <input
          value={String(draft.name)}
          maxLength={100}
          disabled={readOnly}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </label>
      {fields.filter(([k]) => !advanced.has(k)).map(render)}
      {schedule && (
        <fieldset className="schedule">
          <legend>Operating schedule</legend>
          <p>Equal start/end times means 24 hours.</p>
          <div className="time-fields">
            {(["start", "end"] as const).map((k) => (
              <label key={k}>
                {k === "start" ? "Start" : "End"}
                <input
                  type="time"
                  value={schedule[k]}
                  disabled={readOnly}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      schedule: { ...schedule, [k]: e.target.value },
                    })
                  }
                />
              </label>
            ))}
          </div>
          <div className="day-picker">
            {["M", "T", "W", "T", "F", "S", "S"].map((label, i) => (
              <button
                type="button"
                key={i}
                aria-label={
                  [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ][i]
                }
                aria-pressed={schedule.days.includes(i + 1)}
                disabled={readOnly}
                onClick={() =>
                  setDraft({
                    ...draft,
                    schedule: {
                      ...schedule,
                      days: schedule.days.includes(i + 1)
                        ? schedule.days.filter((d) => d !== i + 1)
                        : [...schedule.days, i + 1],
                    },
                  })
                }
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {Object.entries(draft)
        .filter(([, v]) => typeof v === "boolean")
        .map(([key, value]) => (
          <label className="check-field" key={key}>
            <input
              type="checkbox"
              checked={Boolean(value)}
              disabled={readOnly}
              onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
            />
            {key === "switchedOn"
              ? "Appliance switched on"
              : key === "closed"
                ? "Closed / connected"
                : key === "exportEnabled"
                  ? "Allow grid export"
                  : "Grid connection enabled"}
          </label>
        ))}
      {["breaker", "fuse", "cable", "switch"].includes(node.type) && (
        <label className="inspector-field">
          Electrical domain
          <select
            value={String(draft.domain)}
            disabled={readOnly}
            onChange={(e) => setDraft({ ...draft, domain: e.target.value })}
          >
            <option value="ac">AC</option>
            <option value="dc">DC / PV</option>
          </select>
        </label>
      )}
      <details className="advanced">
        <summary>Advanced settings</summary>
        {fields.filter(([k]) => advanced.has(k)).map(render)}
        <p className="panel-hint">
          Tilt, azimuth, module efficiency and voltage are documentation inputs
          in this MVP. The energy model uses rated watts, shading, and
          temperature; it does not model sun position, string sizing or
          electrical safety.
        </p>
      </details>
      <label className="inspector-field">
        Notes
        <textarea
          value={String(draft.notes || "")}
          disabled={readOnly}
          maxLength={2000}
          onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
        />
      </label>
      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}
      {!readOnly && (
        <button className="button primary full" type="submit">
          Apply changes
        </button>
      )}
    </form>
  );
}
export function Inspector({ readOnly }: { readOnly: boolean }) {
  const project = useEditor((s) => s.project),
    id = useEditor((s) => s.selectedId);
  const node = project.nodes.find((n) => n.id === id);
  const [source, setSource] = useState(""),
    [target, setTarget] = useState("");
  return (
    <>
      <div className="panel-title">
        <h2>{node ? "Inspector" : "System overview"}</h2>
        <span>{node ? getDefinition(node.type).category : "LIVE"}</span>
      </div>
      {node ? (
        <>
          <div className="inspector-selected">
            <h3>{String(node.data.name)}</h3>
            {!readOnly && (
              <div>
                <button
                  className="icon-button"
                  aria-label="Duplicate component"
                  onClick={() => useEditor.getState().duplicate([node.id])}
                >
                  <Copy size={16} />
                </button>
                <button
                  className="icon-button danger"
                  aria-label="Delete component"
                  onClick={() => useEditor.getState().remove([node.id])}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </div>
          <NodeForm
            key={node.id + JSON.stringify(node.data)}
            node={node}
            readOnly={readOnly}
          />
        </>
      ) : (
        <>
          <h3 className="inspector-intro">
            A clearer picture
            <br />
            of your energy.
          </h3>
          <p className="panel-hint">
            Select a component to configure its power, capacity, or operating
            schedule.
          </p>
          <div className="overview-stats">
            <div>
              <span>Components</span>
              <strong>{project.nodes.length}</strong>
            </div>
            <div>
              <span>Connections</span>
              <strong>{project.edges.length}</strong>
            </div>
            <div>
              <span>Installed solar</span>
              <strong>
                {project.nodes
                  .filter((n) => n.type.startsWith("solar"))
                  .reduce(
                    (a, n) =>
                      a +
                      (numeric(n, "ratedPowerW") * numeric(n, "quantity", 1)) /
                        1000,
                    0,
                  )
                  .toFixed(2)}{" "}
                <small>kWp</small>
              </strong>
            </div>
          </div>
        </>
      )}
      {!readOnly && (
        <details className="advanced connection-form">
          <summary>
            <Link2 size={14} /> Connect with selectors
          </summary>
          <p className="panel-hint">
            Keyboard-friendly alternative to dragging ports.
          </p>
          <label>
            From
            <select
              aria-label="Connection source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="">Choose output</option>
              {project.nodes.flatMap((n) =>
                portsFor(n)
                  .filter((p) => p.direction !== "input")
                  .map((p) => (
                    <option key={n.id + p.id} value={n.id + "|" + p.id}>
                      {String(n.data.name)} · {p.id}
                    </option>
                  )),
              )}
            </select>
          </label>
          <label>
            To
            <select
              aria-label="Connection target"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              <option value="">Choose input</option>
              {project.nodes.flatMap((n) =>
                portsFor(n)
                  .filter((p) => p.direction !== "output")
                  .map((p) => (
                    <option key={n.id + p.id} value={n.id + "|" + p.id}>
                      {String(n.data.name)} · {p.id}
                    </option>
                  )),
              )}
            </select>
          </label>
          <button
            className="button full"
            disabled={!source || !target}
            onClick={() => {
              const [s, sh] = source.split("|"),
                [t, th] = target.split("|");
              useEditor.getState().connect({
                source: s,
                target: t,
                sourceHandle: sh,
                targetHandle: th,
              });
            }}
          >
            Connect components
          </button>
        </details>
      )}
      <details className="advanced">
        <summary>All connections ({project.edges.length})</summary>
        {project.edges.map((e, index) => (
          <div className="connection-row" key={e.id}>
            <span>
              <strong>W{String(index + 1).padStart(2, "0")}</strong>
              {" · "}
              {String(
                project.nodes.find((n) => n.id === e.source)?.data.name,
              )}{" "}
              ({e.sourceHandle}) →{" "}
              {String(project.nodes.find((n) => n.id === e.target)?.data.name)}
            </span>
            <label>
              Cable color
              <input
                type="color"
                aria-label="Cable color"
                disabled={readOnly}
                value={
                  e.cable?.color ??
                  (e.sourceHandle?.endsWith(":ground")
                    ? "#e5b820"
                    : e.sourceHandle?.endsWith(":negative")
                      ? "#252830"
                      : "#e44940")
                }
                onChange={(event) => {
                  const state = useEditor.getState();
                  state.setProject({
                    ...state.project,
                    edges: state.project.edges.map((edge) =>
                      edge.id === e.id
                        ? {
                            ...edge,
                            cable: {
                              sizeMm2: "2.5",
                              ratedCurrentA: 20,
                              points: [],
                              ...edge.cable,
                              color: event.target.value,
                            },
                          }
                        : edge,
                    ),
                  });
                }}
              />
            </label>
            <label>
              Cable size
              <select
                aria-label="Cable cross-section"
                disabled={readOnly}
                value={e.cable?.sizeMm2 ?? "2.5"}
                onChange={(event) => {
                  const state = useEditor.getState();
                  state.setProject({
                    ...state.project,
                    edges: state.project.edges.map((edge) =>
                      edge.id === e.id
                        ? {
                            ...edge,
                            cable: {
                              ratedCurrentA: 20,
                              points: [],
                              ...edge.cable,
                              sizeMm2: event.target.value as NonNullable<
                                typeof e.cable
                              >["sizeMm2"],
                            },
                          }
                        : edge,
                    ),
                  });
                }}
              >
                {["1.5", "2.5", "4", "6", "10", "16", "25"].map((size) => (
                  <option key={size} value={size}>
                    {size} mm²
                  </option>
                ))}
              </select>
            </label>
            <label>
              Rated capacity (A)
              <input
                aria-label="Cable rated current"
                type="number"
                min="0.1"
                max="10000"
                step="any"
                disabled={readOnly}
                value={e.cable?.ratedCurrentA ?? 20}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (value < 0.1 || value > 10000 || !Number.isFinite(value))
                    return;
                  const state = useEditor.getState();
                  state.setProject({
                    ...state.project,
                    edges: state.project.edges.map((edge) =>
                      edge.id === e.id
                        ? {
                            ...edge,
                            cable: {
                              sizeMm2: "2.5",
                              points: [],
                              ...edge.cable,
                              ratedCurrentA: value,
                            },
                          }
                        : edge,
                    ),
                  });
                }}
              />
            </label>
            {!readOnly && (
              <button
                className="button"
                onClick={() => {
                  useEditor.getState().setProject({
                    ...project,
                    edges: project.edges.map((edge) =>
                      edge.id === e.id
                        ? {
                            ...edge,
                            cable: {
                              sizeMm2: "2.5",
                              ratedCurrentA: 20,
                              ...edge.cable,
                              points: [],
                            },
                          }
                        : edge,
                    ),
                  });
                }}
              >
                Reset route
              </button>
            )}
            {!readOnly && (
              <button
                className="icon-button"
                aria-label="Remove connection"
                onClick={() =>
                  useEditor.getState().setProject({
                    ...project,
                    edges: project.edges.filter((x) => x.id !== e.id),
                  })
                }
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        ))}
      </details>
    </>
  );
}
