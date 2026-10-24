"use client";
import { useLanguage, T } from "@/components/language";

import { useState } from "react";
import {
  Sun,
  Grid2X2,
  Zap,
  BatteryCharging,
  House,
  ChartNoAxesCombined,
  ArrowRight,
} from "lucide-react";
import { Label } from "./ui";
const nodes = [
  {
    name: "Sunlight",
    icon: Sun,
    title: "01 / Sumber energi",
    text: "Cahaya matahari adalah sumber energi. Intensitas dan kondisi lokasi memengaruhi hasil produksi.",
  },
  {
    name: "Solar panels",
    icon: Grid2X2,
    title: "02 / Konversi energi",
    text: "Modul fotovoltaik mengubah cahaya menjadi listrik arus searah (DC). Kapasitas disesuaikan dengan kebutuhan.",
  },
  {
    name: "Inverter",
    icon: Zap,
    title: "03 / Pengelolaan daya",
    text: "Inverter mengubah listrik DC menjadi AC yang dapat digunakan. Jenis inverter menentukan fungsi sistem.",
  },
  {
    name: "Battery / Grid",
    icon: BatteryCharging,
    title: "04 / Penyimpanan & jaringan",
    text: "Energi dapat disimpan dalam baterai atau dilengkapi pasokan jaringan, sesuai konfigurasi yang dipilih.",
  },
  {
    name: "Your world",
    icon: House,
    title: "05 / Energi untuk aktivitas",
    text: "Rumah, bisnis, pompa, dan perangkat menggunakan energi. Beban prioritas ditentukan dalam desain.",
  },
  {
    name: "Monitoring",
    icon: ChartNoAxesCombined,
    title: "06 / Visibilitas & kontrol",
    text: "Data produksi dan pemakaian membantu memahami performa serta mengenali kondisi yang perlu ditindaklanjuti.",
  },
];
export function Ecosystem() {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  return (
    <section className="ecosystem section">
      <div className="container">
        <div className="ecosystem-top">
          <div>
            <Label>
              <T>{"CONNECTED BY DESIGN"}</T>
            </Label>
            <h2>
              <T>{" One system. "}</T>
              <br />
              <span className="muted">
                <T>{"Endless connections."}</T>
              </span>
            </h2>
          </div>
          <p>
            <T>
              {
                " Dari cahaya matahari hingga keputusan yang lebih cerdas. Lihat bagaimana setiap bagian saling terhubung. "
              }
            </T>
          </p>
        </div>
        <div className="energy-flow" aria-label={t("Tahapan ekosistem energi")}>
          {nodes.map((n, i) => (
            <div
              className={`energy-node ${active === i ? "active" : ""}`}
              key={n.name}
            >
              <button
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                aria-pressed={active === i}
                aria-describedby={
                  active === i ? "energy-description" : undefined
                }
              >
                <n.icon size={30} />
                <span>
                  <T>{n.name}</T>
                </span>
              </button>
              <T>{i < 5 && <ArrowRight className="flow-arrow" size={18} />}</T>
            </div>
          ))}
        </div>
        <div
          id="energy-description"
          className="energy-description"
          aria-live="polite"
        >
          <span>
            <T>{nodes[active].title}</T>
          </span>
          <p>
            <T>{nodes[active].text}</T>
          </p>
          <span className="diagram-note">
            <T>{"DIAGRAM KONSEPTUAL"}</T>
          </span>
        </div>
      </div>
    </section>
  );
}
