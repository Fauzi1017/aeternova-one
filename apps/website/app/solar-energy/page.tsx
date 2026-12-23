import { T } from "@/components/language";
import { LocalizedImage as Image } from "@/components/language";
import { ArrowUpRight } from "lucide-react";
import {
  PageHero,
  Button,
  Label,
  Process,
  FAQ,
  FinalCTA,
  JsonLd,
} from "@/components/ui";
import { Ecosystem } from "@/components/ecosystem";
import { site, faqs } from "@/lib/site";
import { metadata as meta } from "@/lib/metadata";
export const generateMetadata = () =>
  meta(
    "Solar Energy",
    "Solar mulai 500 W, on-grid, hybrid, off-grid, dan monitoring yang dirancang dari kebutuhan energi Anda.",
    "/solar-energy",
  );
const options = [
  [
    "On-grid",
    "Terhubung dengan jaringan untuk pemakaian energi saat produksi solar tersedia. Sistem standar tidak menyediakan backup saat PLN padam.",
  ],
  [
    "Hybrid & battery storage",
    "Menggabungkan solar, jaringan, dan penyimpanan energi. Beban prioritas dan fungsi backup dirancang secara khusus.",
  ],
  [
    "Off-grid",
    "Solusi untuk lokasi di luar jaringan. Desain menyeimbangkan produksi, penyimpanan, dan pola pemakaian.",
  ],
  [
    "Solar pumping",
    "Sistem pompa disesuaikan dengan debit, tinggi angkat, sumber air, serta pola kebutuhan di lokasi.",
  ],
  [
    "Energy monitoring",
    "Visibilitas produksi dan konsumsi untuk evaluasi sistem dan identifikasi anomali.",
  ],
];
export default function Solar() {
  return (
    <>
      <PageHero
        label="01 / SOLAR ENERGY"
        title="Solar that fits today—and grows with tomorrow."
        copy="Mulai dari 500 W, dirancang berdasarkan profil beban, kondisi lokasi, target penghematan, dan kebutuhan backup Anda."
      />
      <div className="container feature-photo" data-reveal="">
        <div
          className="parallax-media"
          data-parallax="0.32"
          data-parallax-max="40"
        >
          <Image
            src="/images/solar-hero.jpg"
            alt="Foto ilustrasi deretan panel surya di lahan terbuka"
            fill
            priority
            sizes="90vw"
          />
        </div>
        <Button href="/contact?service=solar">
          <T>{"Hitung Kebutuhan Solar"}</T>
        </Button>
        <span>
          <T>{"FOTO ILUSTRASI / SOLAR ENERGY"}</T>
        </span>
      </div>
      <section className="section container split-section">
        <div>
          <Label>
            <T>{"THE RIGHT CONFIGURATION"}</T>
          </Label>
          <h2>
            <T>{" Kebutuhan berbeda. "}</T>
            <br />
            <T>{" Desain yang berbeda. "}</T>
          </h2>
          <p>
            <T>
              {
                " Kami mulai dari cara Anda menggunakan energi. Konfigurasi dipilih setelah memahami lokasi, beban, dan tujuan proyek. "
              }
            </T>
          </p>
        </div>
        <div className="option-list">
          {options.map(([t, d]) => (
            <div className="option-item" key={t}>
              <h3>
                <T>{t}</T>
                <ArrowUpRight size={20} />
              </h3>
              <p>
                <T>{d}</T>
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="light-panel">
        <div className="container section split-section">
          <div>
            <Label>
              <T>{"BEFORE WE SIZE THE SYSTEM"}</T>
            </Label>
            <h2>
              <T>{"Watt bukan keseluruhan cerita."}</T>
            </h2>
            <p>
              <T>
                {
                  " Kapasitas panel berbeda dengan energi yang bisa digunakan sepanjang hari. Tidak ada janji output atau penghematan sebelum datanya tersedia. "
                }
              </T>
            </p>
          </div>
          <div className="option-list">
            {[
              [
                "Konsumsi & beban puncak",
                "Perangkat yang digunakan, daya listrik terpasang, tagihan, serta jam operasional.",
              ],
              [
                "Kondisi atap & lahan",
                "Luas, struktur, arah, bayangan, dan akses pemasangan maupun perawatan.",
              ],
              [
                "Tujuan & prioritas",
                "Penghematan, backup, kemandirian energi, dan rencana ekspansi ke depan.",
              ],
            ].map(([t, d]) => (
              <div className="option-item" key={t}>
                <h3>
                  <T>{t}</T>
                </h3>
                <p>
                  <T>{d}</T>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container section">
        <Label>EXPLORE YOUR ENERGY</Label>
        <h2>
          <T>{"Coba rancang sistem solar Anda."}</T>
        </h2>
        <p style={{ margin: "22px 0", maxWidth: 600 }}>
          <T>
            {
              "Tambahkan panel, baterai, dan perangkat rumah tangga. Lihat estimasi aliran energi sebelum mendiskusikan desain bersama tim."
            }
          </T>
        </p>
        <Button href={site.simulator}>
          <T>{"Buka Solar Simulator"}</T>
        </Button>
      </section>
      <Ecosystem />
      <Process />
      <section className="container section split-section">
        <div>
          <Label>
            <T>{"WHAT YOU RECEIVE"}</T>
          </Label>
          <h2>
            <T>{" Sistem yang bisa dipahami. "}</T>
            <br />
            <T>{" Bukan sekadar dipasang. "}</T>
          </h2>
        </div>
        <div className="option-list">
          {[
            [
              "Perencanaan yang transparan",
              "Assessment, desain, proposal, daftar komponen (BOM), dan lingkup pekerjaan.",
            ],
            [
              "Komponen dengan peran yang jelas",
              "Panel menghasilkan daya; inverter mengonversi; baterai menyimpan. Mounting, proteksi, serta monitoring melengkapi sistem.",
            ],
            [
              "Handover & dukungan",
              "Commissioning, dokumentasi, panduan penggunaan, dan pembahasan rencana monitoring serta perawatan.",
            ],
          ].map(([t, d]) => (
            <div className="option-item" key={t}>
              <h3>
                <T>{t}</T>
              </h3>
              <p>
                <T>{d}</T>
              </p>
            </div>
          ))}
        </div>
      </section>
      <FAQ />
      <FinalCTA />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Solar Energy System Design & Integration",
          provider: { "@type": "Organization", name: site.name },
          url: `${site.url}/solar-energy`,
          description:
            "Sistem solar mulai 500 W dengan assessment kebutuhan, perancangan, instalasi, dan monitoring.",
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
    </>
  );
}
