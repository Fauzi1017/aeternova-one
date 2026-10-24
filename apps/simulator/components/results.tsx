"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import {
  Sun,
  Plug,
  BatteryCharging,
  UtilityPole,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";
import type { SimulationResult } from "@aeternova/simulation-engine";
import { disclaimer } from "@aeternova/ui";
import { useEditor } from "../stores/editor";
import { money } from "./common";
const Chart = dynamic(() => import("./charts").then((m) => m.PowerChart), {
  ssr: false,
  loading: () => <div className="chart">Loading chart…</div>,
});
export function Results({ result }: { result: SimulationResult }) {
  const [tab, setTab] = useState("Power flow"),
    [expanded, setExpanded] = useState(true);
  const time = useEditor((s) => s.timeIndex),
    step = result.steps[time];
  return (
    <section
      className={`results-panel ${expanded ? "expanded" : "collapsed"}`}
      aria-label="Simulation results"
    >
      <div className="results-top">
        <div className="result-tabs" role="group" aria-label="Result view">
          {["Power flow", "Battery SOC", "Energy & costs", "Warnings"].map(
            (t) => (
              <button
                aria-pressed={tab === t}
                key={t}
                onClick={() => {
                  setTab(t);
                  setExpanded(true);
                }}
              >
                {t}
                {t === "Warnings" && <span>{result.warnings.length}</span>}
              </button>
            ),
          )}
        </div>
        <button
          className="icon-button"
          aria-label={expanded ? "Collapse results" : "Expand results"}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <ChevronDown size={17} />
        </button>
      </div>
      <div className="power-strip">
        {[
          [Sun, "Solar", step.solarKw, "solar"],
          [Plug, "Load", step.loadKw, "load"],
          [
            BatteryCharging,
            "Battery",
            step.batteryDischargeKw - step.batteryChargeKw,
            "battery",
          ],
          [UtilityPole, "Grid", step.gridImportKw - step.gridExportKw, "grid"],
        ].map(([Icon, label, value, key]) => {
          const Symbol = Icon as typeof Sun;
          return (
            <div key={String(key)} className={`power-${key}`}>
              <Symbol size={16} />
              <span>{String(label)}</span>
              <strong>
                {Number(value).toFixed(2)} <small>kW</small>
              </strong>
            </div>
          );
        })}
      </div>
      {expanded && (
        <div className="results-content">
          {tab === "Power flow" || tab === "Battery SOC" ? (
            <div className="chart-layout">
              <Chart result={result} soc={tab === "Battery SOC"} />
              <div className="daily-summary">
                <span>DAILY SNAPSHOT</span>
                <div>
                  <small>Solar generated</small>
                  <strong>
                    {result.totals.solarKwh.toFixed(2)} <em>kWh</em>
                  </strong>
                </div>
                <div>
                  <small>Energy demand</small>
                  <strong>
                    {result.totals.loadKwh.toFixed(2)} <em>kWh</em>
                  </strong>
                </div>
                <div>
                  <small>Battery SOC now</small>
                  <strong>
                    {(step.batterySoc * 100).toFixed(0)} <em>%</em>
                  </strong>
                </div>
                <p>
                  {result.totals.unservedKwh > 0
                    ? `${result.totals.unservedKwh.toFixed(2)} kWh unserved — review warnings.`
                    : "Explore the timeline to follow energy through your system."}
                </p>
              </div>
            </div>
          ) : tab === "Warnings" ? (
            <div className="warnings-list">
              {result.warnings.length ? (
                result.warnings.map((w) => (
                  <div
                    key={w.code + (w.nodeId || "")}
                    className={`warning-row ${w.severity}`}
                  >
                    <AlertTriangle size={16} />
                    <div>
                      <strong>{w.code.replaceAll("_", " ")}</strong>
                      <p>{w.message}</p>
                      <small>{w.fix}</small>
                    </div>
                    {w.nodeId && (
                      <button
                        className="text-button"
                        onClick={() => useEditor.getState().select(w.nodeId!)}
                      >
                        Inspect
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="empty-message">
                  No warnings for this configuration.
                </div>
              )}
            </div>
          ) : (
            <div className="energy-totals">
              {[
                ["Solar generation", result.totals.solarKwh, "kWh"],
                ["Consumption", result.totals.loadKwh, "kWh"],
                ["Grid import", result.totals.gridImportKwh, "kWh"],
                ["Grid export", result.totals.gridExportKwh, "kWh"],
                ["Battery charged", result.totals.batteryChargeKwh, "kWh"],
                [
                  "Battery discharged",
                  result.totals.batteryDischargeKwh,
                  "kWh",
                ],
                ["Unserved energy", result.totals.unservedKwh, "kWh"],
                ["Curtailed energy", result.totals.curtailedKwh, "kWh"],
                ["Peak load", result.peaks.loadKw, "kW"],
                ["Peak solar", result.peaks.solarKw, "kW"],
                ["Solar self-consumption", result.selfConsumption * 100, "%"],
              ].map(([label, v, unit]) => (
                <div key={String(label)}>
                  <span>{label}</span>
                  <strong>
                    {Number(v).toFixed(2)} <small>{unit}</small>
                  </strong>
                </div>
              ))}
              <div>
                <span>Estimated daily baseline</span>
                <strong>{money(result.costs.baselineCost)}</strong>
              </div>
              <div>
                <span>Estimated monthly grid cost</span>
                <strong>{money(result.costs.monthlyGridCost)}</strong>
              </div>
              <div>
                <span>Estimated monthly savings</span>
                <strong>{money(result.costs.monthlySavings)}</strong>
              </div>
              <p>
                Monthly values repeat this day × 30, including initial battery
                energy. They are not seasonal forecasts or a savings guarantee.
                Unserved demand is excluded from savings. Solar generation is
                potential AC output; curtailment is shown separately.
              </p>
            </div>
          )}
        </div>
      )}
      <div className="timeline">
        <label htmlFor="simulation-time">
          {String(Math.floor(step.hour)).padStart(2, "0")}:
          {String((time % 4) * 15).padStart(2, "0")} <small>WIB</small>
        </label>
        <span>00:00</span>
        <input
          id="simulation-time"
          aria-label="Simulation time"
          type="range"
          min={0}
          max={95}
          value={time}
          onChange={(e) => useEditor.getState().setTime(Number(e.target.value))}
        />
        <span>23:45</span>
        <span className="resolution">15 min / step</span>
      </div>
      <p className="disclaimer">{disclaimer}</p>
    </section>
  );
}
