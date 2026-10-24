import { T } from "@/components/language";
import { LocalizedLink as Link } from "@/components/language";
import { LocalizedImage as Image } from "@/components/language";
import {
  ArrowUpRight,
  ArrowRight,
  Aperture,
  Check,
  MoveUpRight,
} from "lucide-react";
import { articles, faqs, processSteps, site, values } from "@/lib/site";
function BrandMark() {
  return (
    <svg viewBox="0 0 720 720" aria-hidden="true">
      <path d="M193.345 641.365C258.44 678.533 334.409 691.981 408.307 679.417C491.499 662.835 531.034 644.36 576.314 609.813C591.254 598.414 607.906 580.221 593.101 568.646C581.553 559.617 563.876 571.477 552.094 580.199C493.642 623.466 428.051 644.303 332 636.993C250.381 619.456 215.109 602.288 174.585 559.742C167.89 538.589 183.409 527.054 197.244 531.406C312.034 634.038 457.672 632.677 576.135 518.819C635.26 498.972 657.756 486.779 651.745 460.152C463.133 513.923 355.138 261.793 99.5102 464.782C71.4841 399.066 70.085 332.916 90.4574 271.944C110.83 210.972 151.713 158.95 206.141 124.742C260.57 90.5344 325.175 76.257 388.95 84.3429C452.725 92.4287 511.723 122.377 555.892 169.086C594.76 210.189 620.028 262.032 628.608 317.582C630.553 330.173 641.482 339.776 654.19 338.882C666.899 337.988 676.561 326.941 674.765 314.328C665.34 248.125 635.617 186.248 589.413 137.388C537.911 82.9235 469.117 48.0022 394.753 38.5738C320.389 29.1454 245.057 45.7933 181.591 85.681C118.126 125.569 70.4547 186.228 46.6998 257.324C22.9449 328.419 24.5763 405.552 51.3161 475.579C78.0558 545.607 128.249 604.196 193.345 641.365Z" fill="var(--brand-navy)" />
      <path d="M506.016 342.5C505.699 359.461 505.109 388.107 492.68 405.456C467.135 399.779 414.902 365.86 353.5 358C203 343 206 403 203.016 342.5C203.016 258.829 270.844 191 354.516 191C438.187 191 507.5 263 506.016 342.5Z" fill="var(--brand-gold)" />
      <circle cx="653.5" cy="395.5" r="36.5" fill="var(--brand-teal)" />
    </svg>
  );
}
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Aeternova beranda">
      <BrandMark />
      <span className="brand-wordmark"><T>{"AETERNOVA"}</T></span>
    </Link>
  );
}
export function Button({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link className={`button ${secondary ? "secondary" : ""}`} href={href}>
      <T>{children}</T>
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      <T>{children}</T>
    </div>
  );
}
export function SectionTitle({
  label,
  title,
  copy,
}: {
  label: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <Label>
          <T>{label}</T>
        </Label>
        <h2>
          <T>{title}</T>
        </h2>
      </div>
      {copy && (
        <p>
          <T>{copy}</T>
        </p>
      )}
    </div>
  );
}
export function Process() {
  return (
    <section className="section container" id="process">
      <SectionTitle
        label="HOW WE WORK"
        title="Dari percakapan pertama. Sampai sistem bekerja."
        copy="Satu proses yang jelas. Keputusan yang terukur. Pendampingan di setiap tahap."
      />
      <div className="process-grid">
        {processSteps.map(([title, text], i) => (
          <div className="process-step" key={title}>
            <span className="step-number">
              <T>{"0"}</T>
              <T>{i + 1}</T>
            </span>
            <ArrowRight size={18} />
            <h3>
              <T>{title}</T>
            </h3>
            <p>
              <T>{text}</T>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Values() {
  return (
    <section className="section values-section">
      <div className="container">
        <SectionTitle
          label="THE AETERNOVA APPROACH"
          title="Good engineering. Lasting possibilities."
          copy="Teknologi yang tepat dimulai dari pemahaman yang baik. Inilah prinsip di balik setiap sistem yang kami rancang."
        />
        <div className="values-grid">
          {values.map(([title, text], i) => (
            <div key={title}>
              <span className="value-icon">
                {i === 0 ? (
                  <Aperture />
                ) : i === 1 ? (
                  <MoveUpRight />
                ) : i === 2 ? (
                  <ArrowUpRight />
                ) : (
                  <Check />
                )}
              </span>
              <h3>
                <T>{title}</T>
              </h3>
              <p>
                <T>{text}</T>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function FAQ({ iot = false }: { iot?: boolean }) {
  return (
    <section className="section container faq-layout">
      <div>
        <Label>
          <T>{"A LITTLE MORE CLARITY"}</T>
        </Label>
        <h2>
          <T>{" Pertanyaan baik. "}</T>
          <br />
          <T>{" Jawaban yang jelas. "}</T>
        </h2>
        <p>
          <T>{"Belum menemukan jawaban untuk kebutuhan Anda?"}</T>
        </p>
        <Link className="text-link" href="/contact">
          <T>{" Mari diskusikan "}</T>
          <ArrowUpRight size={18} />
        </Link>
      </div>
      <div>
        {(iot ? faqs.slice(4) : faqs).map(([q, a]) => (
          <details key={q}>
            <summary>
              <T>{q}</T>
              <span>
                <T>{"+"}</T>
              </span>
            </summary>
            <p>
              <T>{a}</T>
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function FinalCTA() {
  return (
    <section className="final-cta">
      <div className="container">
        <Label>
          <T>{"YOUR NEXT CHAPTER STARTS HERE"}</T>
        </Label>
        <h2>
          <T>{" Let’s design the right system "}</T>
          <br />
          <T>{" for your next project. "}</T>
        </h2>
        <div className="cta-row">
          <Button href="/contact?service=solar">
            <T>{"Solar Assessment"}</T>
          </Button>
          <Button secondary href="/contact?service=iot">
            <T>{" Discuss an IoT Solution "}</T>
          </Button>
        </div>
        <p>
          <T>{"Mulai dari kebutuhan Anda. Kita temukan langkah berikutnya."}</T>
        </p>
      </div>
      <Aperture className="cta-decoration" aria-hidden="true" />
    </section>
  );
}
export function InsightCards({ limit = 3 }: { limit?: number }) {
  return (
    <div className="insight-grid">
      {articles.slice(0, limit).map((a) => (
        <Link
          className="insight-card"
          href={`/insights/${a.slug}`}
          key={a.slug}
        >
          <div className="insight-image">
            <Image
              src={a.image}
              alt={
                a.category === "IoT field notes"
                  ? "Detail papan sirkuit elektronik"
                  : "Ilustrasi teknologi energi"
              }
              fill
              sizes="(max-width: 700px) 90vw, 33vw"
            />
            <span className="image-arrow">
              <ArrowUpRight size={22} />
            </span>
          </div>
          <span className="article-category">
            <T>{a.category}</T>{" "}
            <span>
              <T>{"•"}</T>
            </span>
            <T>{" PANDUAN "}</T>
          </span>
          <h3>
            <T>{a.title}</T>
          </h3>
          <p>
            <T>{a.excerpt}</T>
          </p>
        </Link>
      ))}
    </div>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Brand />
          <p>
            <T>{" Energi lebih mandiri. "}</T>
            <br />
            <T>{" Sistem lebih cerdas. "}</T>
          </p>
          <span className="small muted">
            <T>{" Solar energy & intelligent systems. "}</T>
          </span>
        </div>
        <div>
          <h3>
            <T>{"Explore"}</T>
          </h3>
          <Link href="/solar-energy">
            <T>{"Solar Energy"}</T>
          </Link>
          <Link href="/custom-iot">
            <T>{"Custom IoT"}</T>
          </Link>
          <Link href={site.simulator}>
            <T>{"Solar Simulator"}</T> ↗
          </Link>
          <Link href="/projects">
            <T>{"Projects"}</T>
          </Link>
        </div>
        <div>
          <h3>
            <T>{"Company"}</T>
          </h3>
          <Link href="/about">
            <T>{"About Aeternova"}</T>
          </Link>
          <Link href="/insights">
            <T>{"Insights"}</T>
          </Link>
          <Link href="/privacy-policy">
            <T>{"Privacy Policy"}</T>
          </Link>
        </div>
        <div>
          <h3>
            <T>{"Let’s connect"}</T>
          </h3>
          <Link href="/contact">
            <T>{"Start a conversation ↗"}</T>
          </Link>
          {site.email && (
            <a href={`mailto:${site.email}`}>
              <T>{site.email}</T>
            </a>
          )}
          {site.whatsapp && (
            <a
              href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Halo Aeternova, saya ingin mendiskusikan kebutuhan proyek.")}`}
            >
              <T>{" WhatsApp ↗ "}</T>
            </a>
          )}
          <span className="footer-note">
            <T>{" Dirancang untuk kebutuhan Anda. "}</T>
            <br />
            <T>{" Dibangun untuk langkah berikutnya. "}</T>
          </span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          <T>{"© "}</T>
          {new Date().getFullYear()}
          <T>{" Aeternova"}</T>
        </span>
        <span>
          <T>{"POWERING WHAT COMES NEXT."}</T>
        </span>
        <a href="#top">
          <T>{"Back to top ↑"}</T>
        </a>
      </div>
    </footer>
  );
}
export function PageHero({
  label,
  title,
  copy,
}: {
  label: string;
  title: string;
  copy: string;
}) {
  return (
    <section className="page-hero container">
      <Label>
        <T>{label}</T>
      </Label>
      <h1>
        <T>{title}</T>
      </h1>
      <p>
        <T>{copy}</T>
      </p>
    </section>
  );
}
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
