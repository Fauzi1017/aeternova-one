"use client";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import type { SimulationResult } from "@aeternova/simulation-engine";
export function PowerChart({
  result,
  soc = false,
}: {
  result: SimulationResult;
  soc?: boolean;
}) {
  const data = result.steps.map((s) => ({
    ...s,
    time: `${String(Math.floor(s.hour)).padStart(2, "0")}:${s.hour % 1 === 0 ? "00" : String((s.hour % 1) * 60)}`,
    soc: s.batterySoc * 100,
    battery: s.batteryDischargeKw - s.batteryChargeKw,
    grid: s.gridImportKw - s.gridExportKw,
  }));
  return (
    <div
      className="chart"
      role="img"
      aria-label={
        soc
          ? "Battery state of charge over 24 hours. See the energy summary for totals."
          : "24-hour solar, load, battery and grid power chart. Use the timeline for exact values."
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        {soc ? (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="time" interval={15} tick={{ fontSize: 10 }} />
            <YAxis
              domain={[0, 100]}
              unit="%"
              tick={{ fontSize: 10 }}
              width={42}
            />
            <Tooltip formatter={(v) => `${Number(v).toFixed(1)}%`} />
            <Area
              type="monotone"
              dataKey="soc"
              name="Battery SOC"
              stroke="#5b8def"
              fill="#e8eeff"
              isAnimationActive={false}
            />
          </AreaChart>
        ) : (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="time" interval={15} tick={{ fontSize: 10 }} />
            <YAxis unit=" kW" tick={{ fontSize: 10 }} width={48} />
            <Tooltip formatter={(v) => `${Number(v).toFixed(2)} kW`} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 10 }} />
            <Line
              type="monotone"
              dataKey="solarKw"
              name="Solar"
              stroke="#ca921f"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="loadKw"
              name="Load"
              stroke="#38483f"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="battery"
              name="Battery (+ discharge)"
              stroke="#5b8def"
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="grid"
              name="Grid (+ import)"
              stroke="#8b7fc4"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
