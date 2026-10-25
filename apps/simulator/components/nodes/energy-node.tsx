"use client";
import { memo } from "react";
import { WebGLAsset } from "@aeternova/canvas";
import { summary } from "@aeternova/component-catalog";
import type { ProjectNode, ProjectEdge } from "@aeternova/schema";
import type { DevicePower, InverterPower } from "@aeternova/simulation-engine";
import { useEditor } from "../../stores/editor";
import { DeviceArt, deviceKind } from "./device-art";
import { Terminals } from "./terminals";
export type EnergyNodeData = {
  component: ProjectNode;
  edges: ProjectEdge[];
  readOnly: boolean;
  power?: DevicePower;
  inverter?: InverterPower;
  renderMode: "2d" | "3d";
  angle: number;
  onWebGLUnavailable: () => void;
};
export const EnergyNode = memo(function EnergyNode({
  data,
  selected,
}: {
  data: EnergyNodeData;
  selected?: boolean;
}) {
  const n = data.component;
  const kind = deviceKind(n);
  const power = data.power;
  const powered = power?.status === "powered";
  const status =
    power?.status || (data.inverter?.overloaded ? "overload" : "idle");
  const toggleable =
    n.type === "appliance" || ["switch", "breaker"].includes(n.type);
  const switchKey = n.type === "appliance" ? "switchedOn" : "closed";
  const on = n.data[switchKey] !== false;
  const togglePower = () => {
    if (data.readOnly || !toggleable) return;
    useEditor.getState().updateNode(n.id, { ...n.data, [switchKey]: !on });
  };
  return (
    <div
      className={`physical-node ${selected ? "is-selected" : ""} status-${status}`}
    >
      <div
        className={`device-stage ${toggleable ? "is-toggleable nodrag nopan" : ""}`}
        role={toggleable ? "switch" : undefined}
        aria-checked={toggleable ? on : undefined}
        aria-label={
          toggleable
            ? `${on ? "Turn off" : "Turn on"} ${String(n.data.name)}`
            : undefined
        }
        aria-disabled={toggleable ? data.readOnly : undefined}
        tabIndex={toggleable && !data.readOnly ? 0 : undefined}
        onClick={(event) => {
          if (
            (event.target as HTMLElement).closest(
              ".device-terminal, .canvas-port",
            )
          )
            return;
          togglePower();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          togglePower();
        }}
      >
        {data.renderMode === "3d" ? (
          <WebGLAsset
            onUnavailable={data.onWebGLUnavailable}
            node={n}
            powered={
              powered || (!!data.inverter && data.inverter.suppliedW > 0)
            }
            angle={data.angle}
            fallback={<DeviceArt node={n} powered={powered} />}
          />
        ) : (
          <DeviceArt
            node={n}
            powered={
              powered || (!!data.inverter && data.inverter.suppliedW > 0)
            }
          />
        )}
        <Terminals
          node={n}
          edges={data.edges}
          readOnly={data.readOnly}
          renderMode={data.renderMode}
          angle={data.angle}
        />
      </div>
      <div className="physical-node-caption">
        <strong>{String(n.data.name)}</strong>
        <span>{summary(n)}</span>
      </div>
      {(power || data.inverter || toggleable) && (
        <div className="device-controls">
          <div aria-live="polite">
            {power ? (
              <>
                <b>{power.suppliedW.toFixed(0)} W</b>
                <span>
                  {
                    {
                      powered:
                        kind === "refrigerator"
                          ? "Compressor · avg."
                          : "Powered",
                      off: "Switch off",
                      idle: "Schedule idle",
                      unpowered: "Insufficient power",
                      overload: "Overload",
                    }[power.status]
                  }
                </span>
              </>
            ) : data.inverter ? (
              <>
                <b>
                  {data.inverter.requestedW.toFixed(0)} /{" "}
                  {data.inverter.capacityW.toFixed(0)} W
                </b>
                <span>
                  {data.inverter.overloaded
                    ? "Overload / bypass"
                    : "Connected demand"}
                </span>
              </>
            ) : (
              <span>{on ? "Circuit closed" : "Circuit open"}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
