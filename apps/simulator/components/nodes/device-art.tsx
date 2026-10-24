import { useId, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import type { ProjectNode } from "@aeternova/schema";

/** Fixed artwork coordinates: the terminal overlay uses this same 240 × 180 viewBox. */
export const ART_WIDTH = 240;
export const ART_HEIGHT = 180;
const productRenderKinds = new Set([
  "solar_panel",
  "solar_array",
  "hybrid_inverter",
  "grid_inverter",
  "dc_controller",
  "battery",
  "battery_bank",
  "grid",
  "meter",
  "dc_bus",
  "ac_bus",
  "breaker",
  "fuse",
  "cable",
  "switch",
  "lamp",
  "fan",
  "ac_05",
  "ac_1",
  "ac_15",
  "rice_cooker",
  "water_heater",
  "pump",
]);
function ProductRender({ kind, active }: { kind: string; active: boolean }) {
  const root = useRef<SVGGElement>(null);
  const off = useRef<SVGImageElement>(null);
  const on = useRef<SVGImageElement>(null);
  const hasMechanicalVariant = kind === "switch" || kind === "breaker";
  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const duration = reduceMotion ? 0 : 0.32;
    const context = gsap.context(() => {
      gsap.to(root.current, {
        scale: active ? 1.025 : 1,
        transformOrigin: "center center",
        duration,
        ease: "power2.out",
      });
      gsap.to(off.current, {
        opacity: hasMechanicalVariant && active ? 0 : 1,
        duration,
        ease: "power1.inOut",
      });
      if (on.current) {
        gsap.to(on.current, {
          opacity: active ? 1 : 0,
          duration,
          ease: "power1.inOut",
        });
      }
    }, root);
    return () => context.revert();
  }, [active, hasMechanicalVariant]);
  const base = `/components/electrical/display/${kind}`;
  return (
    <g
      ref={root}
      className={active ? "product-render is-active" : "product-render"}
    >
      <image
        ref={off}
        href={`${base}.webp`}
        x="28"
        y="8"
        width="184"
        height="164"
        preserveAspectRatio="xMidYMid meet"
      />
      {hasMechanicalVariant && (
        <image
          ref={on}
          href={`${base}-on.webp`}
          x="28"
          y="8"
          width="184"
          height="164"
          preserveAspectRatio="xMidYMid meet"
          opacity="0"
        />
      )}
    </g>
  );
}
export function deviceKind(node: ProjectNode): string {
  if (node.type !== "appliance") return node.type;
  const name = String(node.data.name).toLowerCase();
  if (/\b0[.,]5\s*pk\b/.test(name)) return "ac_05";
  if (/\b1[.,]5\s*pk\b/.test(name)) return "ac_15";
  if (/\bac\s*1\s*pk\b/.test(name)) return "ac_1";
  if (/rice cooker/.test(name)) return "rice_cooker";
  if (/water heater/.test(name)) return "water_heater";
  if (/jet pump/.test(name)) return "pump";
  if (node.data.deviceKind && node.data.deviceKind !== "generic")
    return String(node.data.deviceKind);
  // Compatibility for saved projects made before deviceKind existed.
  return /fan|kipas/.test(name)
    ? "fan"
    : /lamp|led bulb/.test(name)
      ? "lamp"
      : /refrigerator|kulkas/.test(name)
        ? "refrigerator"
        : /^ac\b|air conditioner/.test(name)
          ? "ac"
          : /pump|pompa/.test(name)
            ? "pump"
            : /tv|television/.test(name)
              ? "tv"
              : "generic";
}
export function DeviceArt({
  node,
  powered = false,
}: {
  node: ProjectNode;
  powered?: boolean;
}) {
  const id = useId().replaceAll(":", "");
  const kind = deviceKind(node);
  const active =
    kind === "switch" || kind === "breaker"
      ? node.data.closed !== false
      : powered;
  const metal = `url(#${id}-metal)`;
  const dark = `url(#${id}-dark)`;
  const led = powered ? "#77f0b5" : "#526a68";
  const screws = [
    [45, 22],
    [195, 22],
    [45, 138],
    [195, 138],
  ].map(([x, y]) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r="3" fill="#a4b1ba" />
      <path d={`M${x - 2} ${y}h4`} stroke="#53616b" />
    </g>
  ));
  let drawing;
  if (productRenderKinds.has(kind))
    drawing = <ProductRender kind={kind} active={active} />;
  else if (kind.startsWith("solar"))
    drawing = (
      <g>
        <path d="M31 19 199 13 215 139 42 145Z" fill="#5d7186" />
        <path d="M35 15 203 15 211 137 35 137Z" fill="#c9d7df" />
        <rect x="41" y="21" width="156" height="108" rx="2" fill="#123955" />
        {Array.from({ length: 24 }, (_, i) => (
          <g key={i}>
            <rect
              x={44 + (i % 6) * 25}
              y={24 + Math.floor(i / 6) * 26}
              width="22"
              height="23"
              rx="2"
              fill={i % 3 === 0 ? "#225578" : "#194564"}
              stroke="#729ab5"
              strokeWidth=".5"
            />
            <path
              d={`M${55 + (i % 6) * 25} ${24 + Math.floor(i / 6) * 26}v23`}
              stroke="#aec7d6"
              strokeWidth=".4"
            />
          </g>
        ))}
        <path d="m45 24 90 0-80 104H45Z" fill="#d6f2ff" opacity=".08" />
      </g>
    );
  else if (kind.includes("inverter") || kind === "dc_controller")
    drawing = (
      <g>
        <path d="M40 17H193L204 28V141H40Z" fill="#7d939c" />
        <rect
          x="35"
          y="13"
          width="160"
          height="125"
          rx="13"
          fill={metal}
          stroke="#a2b5bd"
        />
        {screws}
        <path
          d="M35 94H195V125Q195 138 182 138H48Q35 138 35 125Z"
          fill={kind === "dc_controller" ? "#2b7390" : "#247566"}
        />
        <text
          x="115"
          y="39"
          textAnchor="middle"
          fill="#324c57"
          fontSize="8"
          letterSpacing="2"
        >
          AETERNOVA
        </text>
        <rect x="76" y="51" width="79" height="34" rx="5" fill="#263e45" />
        <text
          x="115"
          y="72"
          textAnchor="middle"
          fill={led}
          fontSize="13"
          fontFamily="monospace"
        >
          {kind === "dc_controller"
            ? String(node.data.controllerType || "mppt").toUpperCase()
            : "230 V"}
        </text>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M${64 + i * 19} 108v16`}
            stroke="#143f3c"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
        <circle cx="173" cy="65" r="4" fill={led} />
      </g>
    );
  else if (kind.startsWith("battery"))
    drawing = (
      <g>
        <rect x="62" y="20" width="24" height="14" rx="3" fill="#dd765b" />
        <rect x="156" y="20" width="24" height="14" rx="3" fill="#485967" />
        <path d="M48 35H190L202 46V138H48Z" fill="#273e49" />
        <rect x="40" y="30" width="151" height="105" rx="8" fill={dark} />
        <rect x="42" y="34" width="147" height="19" rx="3" fill="#66857f" />
        <rect x="63" y="65" width="108" height="52" rx="4" fill="#edf2e9" />
        <text x="117" y="85" textAnchor="middle" fontSize="10" fill="#264c44">
          {node.data.chemistry === "lead_acid" ? "LEAD ACID" : "LiFePO4 BANK"}
        </text>
        <text x="117" y="105" textAnchor="middle" fontSize="16" fill="#264c44">
          {String(node.data.voltageV)} V
        </text>
        <text x="72" y="48" fill="white">
          +
        </text>
        <text x="163" y="48" fill="white">
          −
        </text>
      </g>
    );
  else if (kind === "fan")
    drawing = (
      <g>
        <path d="M112 108h16v30h-16z" fill="#83979f" />
        <ellipse cx="120" cy="138" rx="46" ry="9" fill={metal} />
        <circle
          cx="120"
          cy="64"
          r="52"
          fill="#e0e9e9"
          stroke="#536e7a"
          strokeWidth="5"
        />
        <g className={powered ? "device-fan is-spinning" : "device-fan"}>
          {[0, 120, 240].map((a) => (
            <path
              key={a}
              d="M120 65C88 65 78 38 100 26C124 13 133 42 120 65"
              fill="#398d98"
              transform={`rotate(${a} 120 64)`}
            />
          ))}
        </g>
        {[19, 32, 44].map((r) => (
          <circle
            key={r}
            cx="120"
            cy="64"
            r={r}
            fill="none"
            stroke="#67838b"
            strokeWidth=".8"
          />
        ))}
        {[0, 45, 90, 135].map((a) => (
          <path
            key={a}
            d="M70 64h100"
            stroke="#67838b"
            strokeWidth=".8"
            transform={`rotate(${a} 120 64)`}
          />
        ))}
        <circle cx="120" cy="64" r="9" fill={metal} />
      </g>
    );
  else if (kind === "lamp")
    drawing = (
      <g>
        <ellipse cx="120" cy="139" rx="35" ry="7" fill="#c7d1cf" />
        {powered && (
          <circle
            className="device-glow"
            cx="120"
            cy="62"
            r="57"
            fill="#ffe391"
            opacity=".35"
          />
        )}
        <path
          d="M102 101C103 88 85 82 85 57a35 35 0 0 1 70 0c0 25-18 31-17 44Z"
          fill={powered ? "#fff2bd" : "#e6eeee"}
          stroke="#a7b8ba"
          strokeWidth="2"
        />
        <path d="M103 100h34v24l-10 9h-14l-10-9Z" fill="#81929c" />
        {[105, 112, 119].map((y) => (
          <path key={y} d={`M104 ${y}h32`} stroke="#c9d4d7" strokeWidth="3" />
        ))}
        <path
          d="m112 93-5-30 13 7 13-7-5 30"
          stroke={powered ? "#edb244" : "#bac5c5"}
          fill="none"
          strokeWidth="3"
        />
      </g>
    );
  else if (kind === "refrigerator")
    drawing = (
      <g>
        <path d="M78 13H161L171 24V143H78Z" fill="#82979e" />
        <rect
          x="70"
          y="10"
          width="91"
          height="132"
          rx="7"
          fill={metal}
          stroke="#91a4aa"
        />
        <path d="M71 55h89" stroke="#7d929a" strokeWidth="2" />
        <path
          d="M82 30v15m0 26v28"
          stroke="#526b77"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect x="118" y="23" width="28" height="16" rx="2" fill="#263e45" />
        <text x="132" y="34" textAnchor="middle" fill={led} fontSize="9">
          4°
        </text>
        <circle cx="142" cy="128" r="3" fill={led} />
      </g>
    );
  else if (kind === "ac")
    drawing = (
      <g>
        <path d="M30 36H204L214 46V102H30Z" fill="#a2b4ba" />
        <rect
          x="26"
          y="30"
          width="180"
          height="69"
          rx="12"
          fill={metal}
          stroke="#b0bec4"
        />
        <path d="M39 79h154l-7 14H46Z" fill="#526e7b" />
        <path d="M43 85h146" stroke="#b2c9cb" />
        <text
          x="177"
          y="59"
          textAnchor="middle"
          fill={powered ? "#208777" : "#94a7aa"}
          fontSize="16"
          fontFamily="monospace"
        >
          {Number(node.data.temperatureC || 24)}°
        </text>
        <text x="44" y="57" fill="#809599" fontSize="7" letterSpacing="2">
          AETERNOVA
        </text>
        {powered && (
          <g
            className="device-flow"
            stroke="#61b8c4"
            fill="none"
            strokeWidth="2"
          >
            {[65, 115, 165].map((x) => (
              <path key={x} d={`M${x} 106q-8 12 0 24t0 17`} />
            ))}
          </g>
        )}
      </g>
    );
  else if (kind === "tv")
    drawing = (
      <g>
        <path d="M109 117h22v19h-22z" fill="#526271" />
        <path
          d="M83 140h74"
          stroke="#4a6070"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="28" y="17" width="184" height="108" rx="6" fill="#283c49" />
        <rect
          x="34"
          y="23"
          width="172"
          height="94"
          rx="2"
          fill={powered ? "#286b89" : "#182933"}
        />
        {powered && (
          <g>
            <circle cx="162" cy="48" r="15" fill="#ffe5a6" />
            <path d="m34 100 48-46 45 39 30-25 49 33v16H34Z" fill="#72bdad" />
            <path d="m34 110 65-34 51 41H34Z" fill="#3b928a" />
          </g>
        )}
        <circle cx="120" cy="121" r="1.5" fill={led} />
      </g>
    );
  else if (kind === "pump")
    drawing = (
      <g>
        <path
          d="M46 70H27V39h22v14h22"
          fill="none"
          stroke="#869da6"
          strokeWidth="13"
        />
        <rect x="81" y="47" width="107" height="72" rx="20" fill="#327d88" />
        {[103, 115, 127, 139, 151, 163].map((x) => (
          <path key={x} d={`M${x} 56v52`} stroke="#205e6a" strokeWidth="5" />
        ))}
        <circle
          cx="79"
          cy="84"
          r="33"
          fill={metal}
          stroke="#7a929c"
          strokeWidth="4"
        />
        <circle cx="79" cy="84" r="15" fill="#487f8b" />
        <path d="M59 126h120" stroke="#5d7783" strokeWidth="10" />
        <path d="M179 80h31v42" fill="none" stroke="#98acb0" strokeWidth="14" />
        {powered && (
          <path
            className="device-flow"
            d="M25 40v30h32m135 10h18v43"
            fill="none"
            stroke="#62dbed"
            strokeWidth="4"
            strokeDasharray="5 5"
          />
        )}
      </g>
    );
  else if (kind === "ac_bus" && /socket/i.test(String(node.data.name)))
    drawing = (
      <g>
        <rect
          x="64"
          y="24"
          width="112"
          height="112"
          rx="16"
          fill={metal}
          stroke="#a9b9bf"
        />
        <circle
          cx="120"
          cy="79"
          r="38"
          fill="#d5dfe0"
          stroke="#a6b5bb"
          strokeWidth="3"
        />
        <circle cx="106" cy="80" r="6" fill="#3b505b" />
        <circle cx="134" cy="80" r="6" fill="#3b505b" />
        <path d="M120 43v10m0 53v11" stroke="#9a8970" strokeWidth="5" />
      </g>
    );
  else if (kind === "breaker" || kind === "switch" || kind === "fuse")
    drawing = (
      <g>
        <rect
          x="79"
          y="15"
          width="83"
          height="126"
          rx="5"
          fill={metal}
          stroke="#a0b0b7"
        />
        {[32, 123].map((y) => (
          <g key={y}>
            <rect
              x="96"
              y={y - 8}
              width="50"
              height="15"
              rx="2"
              fill="#657882"
            />
            <circle cx="121" cy={y} r="5" fill="#c3cbd0" />
            <path d={`M118 ${y}h6`} stroke="#5e707b" />
          </g>
        ))}
        {kind === "fuse" ? (
          <g>
            <rect x="105" y="49" width="31" height="55" rx="3" fill="#d8e5d5" />
            <path
              d="m120 54-4 18 8 8-4 18"
              stroke="#b38a41"
              fill="none"
              strokeWidth="3"
            />
          </g>
        ) : (
          <g>
            <rect x="97" y="51" width="46" height="51" rx="3" fill="#324b58" />
            <rect
              x="100"
              y={node.data.closed === false ? 76 : 54}
              width="40"
              height="22"
              rx="3"
              fill={node.data.closed === false ? "#d3846d" : "#429c88"}
            />
          </g>
        )}
        <text x="121" y="113" textAnchor="middle" fontSize="7" fill="#3c5965">
          {String(node.data.domain || "AC").toUpperCase()} ·{" "}
          {String(node.data.ratedCurrentA || 32)}A
        </text>
      </g>
    );
  else
    drawing = (
      <g>
        <path d="M40 24h155l9 9v105H40Z" fill="#81969e" />
        <rect
          x="35"
          y="19"
          width="160"
          height="115"
          rx="9"
          fill={metal}
          stroke="#9db0b9"
        />
        {screws}
        <rect x="62" y="46" width="104" height="60" rx="5" fill={dark} />
        {kind.includes("bus") ? (
          [0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <path
                d={`M${75 + i * 19} 55v42`}
                stroke="#c8a46a"
                strokeWidth="5"
              />
              <circle cx={75 + i * 19} cy="62" r="3" fill="#e3d3b1" />
            </g>
          ))
        ) : (
          <>
            <path d="m127 54-20 24h16l-10 21 26-29h-18Z" fill="#92b9b0" />
            <circle cx="178" cy="118" r="3" fill={led} />
          </>
        )}
      </g>
    );
  return (
    <svg
      className="device-art"
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-metal`} x2="1" y2="1">
          <stop stopColor="#fcfdfc" />
          <stop offset=".5" stopColor="#e0e8e9" />
          <stop offset="1" stopColor="#bccdd2" />
        </linearGradient>
        <linearGradient id={`${id}-dark`} x2="1" y2="1">
          <stop stopColor="#425d69" />
          <stop offset="1" stopColor="#223944" />
        </linearGradient>
      </defs>
      {drawing}
    </svg>
  );
}
