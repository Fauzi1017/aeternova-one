import { T } from "@/components/language";
import { LocalizedImage as Image } from "@/components/language";
import { LocalizedLink as Link } from "@/components/language";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Sun,
  Radio,
  ArrowRight,
} from "lucide-react";
import { site } from "@/lib/site";
import { HeroMedia } from "@/components/hero-media";
import { Ecosystem } from "@/components/ecosystem";
import {
  Button,
  Label,
  LogoArcWatermark,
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
      <section className="hero">
        <HeroMedia />
        <div className="hero-overlay" />
        <LogoArcWatermark className="hero-watermark" speed={0.22} rotate={10} />
        <div className="container hero-content">
          <Label>
            <T>{"SOLAR ENERGY × CUSTOM IoT"}</T>
          </Label>
          <h1>
            <T>{" Powering a smarter, "}</T>
            <br />
            <T>{" more sustainable "}</T>
            <br />
            <span>
              <T>{"future."}</T>
            </span>
          </h1>
          <p>
            <T>
              {
                " Aeternova designs connected solar energy and custom IoT systems built around the way you live, work, and grow. "
              }
            </T>
          </p>
          <div className="cta-row">
            <Button href={site.simulator}>
              <T>{"Open Solar Studio"}</T>
            </Button>
            <Button href="/solar-energy" secondary>
              <T>{"Explore Solar Solutions"}</T>
            </Button>
            <Button href="/contact?service=iot" secondary>
              <T>{" Discuss an IoT Project "}</T>
            </Button>
          </div>
        </div>
        <div className="hero-bottom container">
          <a href="#introduction" className="scroll-hint">
            <span>
              <ArrowDown size={16} />
            </span>
            <T> </T>
            <T>{" SCROLL TO EXPLORE "}</T>
          </a>
          <p>
            <T>{" From "}</T>
            <strong>
              <T>{"500 W"}</T>
            </strong>
            <T>{" residential systems to scalable "}</T>
            <br />
            <T>{" commercial and custom automation projects. "}</T>
          </p>
          <span className="hero-index">
            <T>{" 01 "}</T>
            <span>
              <T>{"/"}</T>
            </span>
            <T>{" THE NEXT CHAPTER "}</T>
          </span>
        </div>
        <div className="hero-side-label">
          <T>{"ENGINEERED FOR A CONNECTED FUTURE"}</T>
        </div>
      </section>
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
      <section className="section container intro" id="introduction">
        <div data-reveal="">
          <Label>
            <T>{"ENERGY. INTELLIGENCE. TOGETHER."}</T>
          </Label>
          <h2>
            <T>{" Energy systems designed "}</T>
            <br />
            <T>{" as one "}</T>
            <span className="serif">
              <T>{"connected"}</T>
            </span>
            <br />
            <T>{" ecosystem. "}</T>
          </h2>
        </div>
        <div className="intro-copy" data-reveal="">
          <span className="mini-orbit">
            <Sun size={26} />
            <span />
            <Radio size={26} />
          </span>
          <p>
            <T>
              {
                " Kami percaya energi yang lebih baik bukan hanya tentang sumbernya. Tetapi juga bagaimana semuanya bekerja bersama. "
              }
            </T>
          </p>
          <p className="muted">
            <T>
              {
                " Aeternova menghubungkan perancangan solar, integrasi hardware, dan software yang cerdas. Dari kebutuhan pertama hingga sistem yang dapat Anda pantau dan kembangkan. "
              }
            </T>
          </p>
          <Link href="/about" className="text-link">
            <T>{" Get to know Aeternova "}</T>
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section className="solutions" id="solutions">
        <div className="container">
          <SectionTitle
            label="TWO CAPABILITIES. ONE VISION."
            title="Cleaner energy. Smarter possibilities."
          />
          <div className="solution-showcase solar-showcase" data-reveal="">
            <div
              className="parallax-media"
              data-parallax="0.34"
              data-parallax-max="42"
            >
              <Image
                src="/images/solar-hero.jpg"
                alt="Foto ilustrasi instalasi panel surya di area terbuka"
                fill
                sizes="(max-width: 768px) 100vw, 90vw"
              />
            </div>
            <div className="solution-shade" />
            <div className="solution-content">
              <span className="solution-number">
                <T>{"01 / SOLAR ENERGY"}</T>
              </span>
              <Sun className="solution-icon" />
              <h3>
                <T>{" Clean energy. "}</T>
                <br />
                <T>{" Engineered around you. "}</T>
              </h3>
              <p>
                <T>
                  {
                    " Mulai dari 500 W hingga skala komersial. Sistem solar yang dirancang mengikuti kebutuhan energi dan kondisi nyata Anda. "
                  }
                </T>
              </p>
              <div className="tags">
                <span>
                  <T>{"Residential"}</T>
                </span>
                <span>
                  <T>{"Commercial"}</T>
                </span>
                <span>
                  <T>{"Hybrid & Off-grid"}</T>
                </span>
              </div>
              <Button href="/solar-energy">
                <T>{"Explore Solar Energy"}</T>
              </Button>
            </div>
            <div
              className="solution-caption"
              data-parallax="-0.14"
              data-parallax-max="18"
            >
              <span>
                <T>{"DESIGNED TO SCALE"}</T>
              </span>
              <strong>
                <T>{" 500 W "}</T>
                <ArrowRight />
                <T>{" & beyond "}</T>
              </strong>
            </div>
          </div>
          <div className="solution-showcase iot-showcase" data-reveal="">
            <div
              className="parallax-media"
              data-parallax="0.34"
              data-parallax-max="42"
            >
              <Image
                src="/images/iot.jpg"
                alt="Foto ilustrasi sirkuit elektronik untuk integrasi perangkat IoT"
                fill
                sizes="(max-width: 768px) 100vw, 90vw"
              />
            </div>
            <div className="solution-shade" />
            <div className="solution-content">
              <span className="solution-number">
                <T>{"02 / CUSTOM IoT"}</T>
              </span>
              <Radio className="solution-icon" />
              <h3>
                <T>{" Connect. Measure. "}</T>
                <br />
                <T>{" Automate. "}</T>
              </h3>
              <p>
                <T>
                  {
                    " Ubah data menjadi tindakan. Sensor, dashboard, dan otomasi yang dibangun untuk cara kerja Anda. "
                  }
                </T>
              </p>
              <div className="tags">
                <span>
                  <T>{"Smart Home"}</T>
                </span>
                <span>
                  <T>{"Smart Farming"}</T>
                </span>
                <span>
                  <T>{"Energy Monitoring"}</T>
                </span>
              </div>
              <Button href="/custom-iot">
                <T>{"Explore Custom IoT"}</T>
              </Button>
            </div>
            <div
              className="iot-orbit"
              data-parallax="-0.18"
              data-parallax-rotate="14"
              data-parallax-max="22"
              aria-hidden="true"
            >
              <Radio size={48} />
              <span className="orbit-dot" />
            </div>
            <span className="concept-label">
              <T>{" CONNECTED SYSTEMS / CONCEPT VISUAL "}</T>
            </span>
          </div>
        </div>
      </section>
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
