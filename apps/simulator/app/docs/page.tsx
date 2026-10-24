import Link from "next/link";
import { SiteHeader } from "../../components/common";
import { disclaimer } from "@aeternova/ui";
export const metadata = { title: "Guide & Model Assumptions" };
export default function Docs() {
  return (
    <>
      <SiteHeader />
      <article className="content-page guide">
        <span className="eyebrow">A LITTLE CONTEXT GOES A LONG WAY</span>
        <h1>Understand your model.</h1>
        <p>{disclaimer}</p>
        <h2>Build → connect → simulate</h2>
        <p>
          Add components by dragging from the library or clicking the add
          button. Select a component, change its values, then choose Apply
          changes. Drag between compatible ports—or use “Connect with selectors”
          in the inspector for a keyboard-friendly alternative. Unconnected
          equipment does not contribute energy.
        </p>
        <h2>The 24-hour model</h2>
        <p>
          The engine runs 96 intervals of 15 minutes in Asia/Jakarta. The
          selected date sets appliance weekdays; the default sunlight curve is
          illustrative and does not represent a weather forecast or a specific
          Indonesian location. Overnight schedules use the day on which the
          schedule starts. Equal start and end times mean 24-hour operation.
        </p>
        <h2>Energy dispatch</h2>
        <p>
          Solar first serves loads. Surplus charges batteries, then exports if
          enabled; otherwise it is curtailed. Batteries meet remaining demand
          within power and minimum-SOC limits. A connected grid supplies the
          rest. Without it, unmet demand is explicitly shown. Inverter output
          limits apply to combined solar and battery load supply.
        </p>
        <h2>Electrical limits</h2>
        <p>
          DC/PV, battery, and AC ports are distinct. Cables and protection
          devices model connectivity and switch state only; their labels are not
          validated safety calculations. Tilt, azimuth, voltage, and module
          efficiency are documented inputs, not a physical sun-position or
          string-sizing solver. Multiple parallel inverter paths are flagged;
          use separate electrical islands.
        </p>
        <h2>Tariffs and estimates</h2>
        <p>
          The sample 1,444 IDR/kWh tariff is supplied by the planning documents
          and is not a verified current tariff. Edit it to your applicable rate.
          Export compensation defaults to zero. Monthly figures repeat one day
          30 times, including initial stored battery energy, so they are not
          recurring savings forecasts. Unserved load is not counted as savings.
        </p>
        <h2>Your work & privacy</h2>
        <p>
          Guest designs are stored in IndexedDB, with localStorage fallback.
          Clearing browser data removes local designs. Export JSON for an
          independent backup. Your design is uploaded only after an explicit
          cloud save and authentication. Shared links publish a snapshot,
          including your component notes; remove private information first.
          Disabling links prevents future access but cannot revoke downloaded
          copies.
        </p>
        <h2>Keyboard shortcuts</h2>
        <table>
          <tbody>
            {[
              ["Space + drag", "Pan canvas"],
              ["Shift + drag", "Select multiple components"],
              ["Delete / Backspace", "Delete selection"],
              ["Cmd/Ctrl + Z", "Undo"],
              ["Cmd/Ctrl + Shift + Z", "Redo"],
              ["Cmd/Ctrl + D", "Duplicate selection"],
              ["Cmd/Ctrl + S", "Save to account"],
              ["F", "Fit canvas"],
              ["R", "Run / pause timeline"],
            ].map(([key, action]) => (
              <tr key={key}>
                <th>{key}</th>
                <td>{action}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Auto-design</h2>
        <p>
          The preliminary sizing helper uses an illustrative yield of 4
          kWh/kWp/day, 80% usable storage, and 95% discharge efficiency. It
          limits panel count to roof capacity. The generated example’s appliance
          schedule must still be adapted to your actual household.
        </p>
        <Link className="button primary" href="/simulator">
          Return to the studio ↗
        </Link>
      </article>
    </>
  );
}
