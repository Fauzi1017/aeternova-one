import Link from "next/link";
import { Sun, BatteryCharging, Zap, House, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "../../components/common";
export const metadata = { title: "Example Systems" };
export default function Examples() {
  return (
    <>
      <SiteHeader />
      <div className="content-page">
        <span className="eyebrow">LEARN BY EXPLORING</span>
        <h1>
          A starting point,
          <br />
          not a prescription.
        </h1>
        <p>
          These are illustrative designs, not customer projects or installation
          recommendations.
        </p>
        <div className="example-card">
          <div className="example-diagram">
            <Sun />
            <span>→</span>
            <Zap />
            <span>→</span>
            <House />
            <BatteryCharging />
          </div>
          <div>
            <span className="eyebrow">01 / CONNECTED HOME</span>
            <h2>Aeternova Family Home</h2>
            <p>
              6 × 550 W panels · 5 kW hybrid inverter · 10 kWh battery · AC,
              refrigerator, TV, water pump, lights, and grid.
            </p>
            <Link className="button primary" href="/simulator?example=family">
              Open example <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <Link className="text-link" href="/simulator">
          Or start with your own canvas ↗
        </Link>
      </div>
    </>
  );
}
