"use client";
import type { ProjectDocument } from "@aeternova/schema";
import type { SimulationResult } from "@aeternova/simulation-engine";
import { summary } from "@aeternova/component-catalog";
import { disclaimer } from "@aeternova/ui";
import { Modal, money } from "./common";
export function Report({
  project,
  result,
  onClose,
}: {
  project: ProjectDocument;
  result: SimulationResult;
  onClose: () => void;
}) {
  return (
    <Modal title="Project report" onClose={onClose}>
      <div className="print-report">
        <span className="eyebrow">AETERNOVA / SOLAR STUDIO</span>
        <h2>{project.metadata.name}</h2>
        <p>
          Planning estimate · {project.settings.simulationDate} · Asia/Jakarta
        </p>
        <div className="report-summary">
          <p>
            Solar: <strong>{result.totals.solarKwh.toFixed(2)} kWh/day</strong>
          </p>
          <p>
            Demand: <strong>{result.totals.loadKwh.toFixed(2)} kWh/day</strong>
          </p>
          <p>
            Grid import:{" "}
            <strong>{result.totals.gridImportKwh.toFixed(2)} kWh/day</strong>
          </p>
          <p>
            Unserved demand:{" "}
            <strong>{result.totals.unservedKwh.toFixed(2)} kWh/day</strong>
          </p>
          <p>
            Estimated monthly savings:{" "}
            <strong>{money(result.costs.monthlySavings)}</strong>
          </p>
        </div>
        <h3>24-hour power profile</h3>
        <svg
          viewBox="0 0 600 130"
          role="img"
          aria-label="Solar and load power profile"
        >
          <line x1="0" y1="120" x2="600" y2="120" stroke="#bbb" />
          {[
            ["solarKw", "#bb8819"],
            ["loadKw", "#34563f"],
          ].map(([key, color]) => (
            <polyline
              key={key}
              fill="none"
              stroke={color}
              strokeWidth="2"
              points={result.steps
                .map(
                  (s, i) =>
                    `${(i / 95) * 600},${120 - (Number(s[key as keyof typeof s]) / Math.max(result.peaks.solarKw, result.peaks.loadKw, 0.1)) * 110}`,
                )
                .join(" ")}
            />
          ))}
        </svg>
        <p>Gold: solar · Green: load · 00:00 to 23:45 WIB</p>
        <h3>Component list</h3>
        <table>
          <thead>
            <tr>
              <th>Component</th>
              <th>Configuration</th>
            </tr>
          </thead>
          <tbody>
            {project.nodes.map((n) => (
              <tr key={n.id}>
                <td>{String(n.data.name)}</td>
                <td>{summary(n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Assumptions</h3>
        <p>
          15-minute resolution. Illustrative clear-day curve ×{" "}
          {project.settings.irradianceScale}. Cell temperature{" "}
          {project.settings.cellTemperatureC} °C. Import tariff{" "}
          {money(project.settings.tariffPerKwh)}/kWh. Export credit{" "}
          {money(project.settings.exportRatePerKwh)}/kWh. Monthly estimates
          repeat this day 30 times including starting battery energy; no
          seasonal weather forecast. Unserved demand is not counted as savings.
        </p>
        <h3>Warnings & next steps</h3>
        {result.warnings.map((w) => (
          <p key={w.code + (w.nodeId || "")}>
            <strong>{w.code}:</strong> {w.message} {w.fix}
          </p>
        ))}
        <p className="disclaimer">{disclaimer}</p>
      </div>
      <button
        className="button primary full no-print"
        onClick={() => window.print()}
      >
        Print / Save as PDF
      </button>
    </Modal>
  );
}
