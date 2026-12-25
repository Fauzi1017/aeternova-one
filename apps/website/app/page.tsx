import { T } from "@/components/language";
import { LocalizedLink as Link } from "@/components/language";
import { ArrowUpRight, Check, Sun, Radio } from "lucide-react";
import { Ecosystem } from "@/components/ecosystem";
import { SolarDayJourney } from "@/components/solar-day-journey";
import {
  SectionTitle,
  Values,
  Process,
  InsightCards,
  FinalCTA,
  FAQ,
} from "@/components/ui";
import { metadata as meta } from "@/lib/metadata";

export const generateMetadata = () =>
  meta(
    "Solar Energy & Custom IoT",
    "Aeternova merancang sistem energi surya dan custom IoT yang terintegrasi untuk rumah, bisnis, dan pertanian.",
    "/",
  );

export default function Home() {
  return (
    <>
      <SolarDayJourney />
      <div className="credibility">
        <div className="container">
          {[
            "Solar System Design",
            "Installation & Integration",
            "Energy Monitoring",
            "Custom IoT Development",
            "Maintenance & Support",
          ].map((t) => (
            <span key={t}>
              <Check size={14} />
              <T>{t}</T>
            </span>
          ))}
        </div>
      </div>
      <Ecosystem />
      <Values />
      <section className="section container project-section">
        <SectionTitle
          label="BUILT FOR THE REAL WORLD"
          title="Real challenges. Thoughtful solutions."
        />
        <div className="project-empty" data-reveal="">
          <div className="project-symbol">
            <Sun />
            <Radio />
          </div>
          <div>
            <span className="status-label">
              <T>{" PROJECT DOCUMENTATION COMING SOON "}</T>
            </span>
            <h3>
              <T>{" Setiap sistem punya cerita. "}</T>
              <br />
              <T>{" Kami sedang menyiapkan ceritanya. "}</T>
            </h3>
            <p>
              <T>
                {
                  " Dokumentasi proyek akan ditampilkan setelah data dan izin publikasi terverifikasi. "
                }
              </T>
            </p>
          </div>
          <Link
            href="/projects"
            className="circle-link"
            aria-label="Lihat halaman proyek"
          >
            <ArrowUpRight />
          </Link>
        </div>
      </section>
      <Process />
      <section className="section insights-section">
        <div className="container">
          <div className="heading-with-link">
            <SectionTitle
              label="INSIGHTS & IDEAS"
              title="A little knowledge. A better next step."
            />
            <Link href="/insights" className="text-link">
              <T>{" All insights "}</T>
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <InsightCards />
        </div>
      </section>
      <FAQ />
      <FinalCTA />
    </>
  );
}
