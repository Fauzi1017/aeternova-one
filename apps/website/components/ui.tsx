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
    <span className="brand-emblem" aria-hidden="true">
      <svg viewBox="0 0 660 648" fill="none" aria-hidden="true">
        <path
          d="M163.345 605.365C228.44 642.533 304.409 655.981 378.307 643.417C461.499 626.835 501.034 608.36 546.314 573.813C561.254 562.414 577.906 544.221 563.101 532.646C551.553 523.617 533.876 535.477 522.094 544.199C463.642 587.466 398.051 608.303 302 600.993C220.381 583.456 185.109 566.288 144.585 523.742C142.875 521.946 141.412 519.838 140.915 517.408C137.89 502.589 153.409 491.054 167.244 495.406C169.12 495.996 170.747 497.195 172.204 498.516C282.034 598.038 427.672 596.677 546.135 482.819C547.026 481.962 548.135 481.299 549.312 480.921C605.26 462.972 627.756 450.779 621.745 424.152C621.62 423.597 621.021 423.264 620.474 423.423C433.133 477.923 325.138 225.793 69.5102 428.782C68.467 429.61 66.8454 429.272 66.3467 428.036C65.6882 426.406 65.0447 424.767 64.4163 423.122C41.4841 363.066 40.085 296.916 60.4574 235.944C80.8297 174.972 121.713 122.95 176.141 88.7423C230.57 54.5344 295.175 40.257 358.95 48.3429C422.725 56.4287 481.723 86.3775 525.892 133.086C564.76 174.189 590.028 226.032 598.608 281.582C600.553 294.173 611.482 303.776 624.19 302.882C636.899 301.988 646.561 290.941 644.765 278.328C635.34 212.125 605.617 150.248 559.413 101.388C507.911 46.9235 439.117 12.0022 364.753 2.57377C290.389 -6.85462 215.057 9.79332 151.591 49.681C88.1261 89.5686 40.4547 150.228 16.6998 221.324C-7.05508 292.419 -5.42365 369.552 21.3161 439.579C48.0558 509.607 98.2495 568.196 163.345 605.365Z"
          fill="#102A43"
        />
        <path
          d="M476.016 306.5C475.699 323.461 475.109 352.107 462.68 369.456C462.219 370.099 461.435 370.391 460.672 370.184C437.135 363.779 384.902 329.86 323.5 322C173 307 176 367 173.016 306.5C173.016 222.829 240.844 155 324.516 155C408.187 155 477.5 227 476.016 306.5Z"
          fill="#F4B942"
        />
        <circle cx="623.5" cy="359.5" r="36.5" fill="#1F8A8A" />
      </svg>
    </span>
  );
}
export function LogoArcWatermark({
  className = "",
  speed = 0.16,
  rotate = 8,
}: {
  className?: string;
  speed?: number;
  rotate?: number;
}) {
  return (
    <div
      className={`logo-watermark ${className}`}
      data-parallax={String(speed)}
      data-parallax-rotate={String(rotate)}
      data-parallax-max="72"
      aria-hidden="true"
    >
      <svg viewBox="0 0 660 648" fill="none">
        <path
          d="M163.345 605.365C228.44 642.533 304.409 655.981 378.307 643.417C461.499 626.835 501.034 608.36 546.314 573.813C561.254 562.414 577.906 544.221 563.101 532.646C551.553 523.617 533.876 535.477 522.094 544.199C463.642 587.466 398.051 608.303 302 600.993C220.381 583.456 185.109 566.288 144.585 523.742C142.875 521.946 141.412 519.838 140.915 517.408C137.89 502.589 153.409 491.054 167.244 495.406C169.12 495.996 170.747 497.195 172.204 498.516C282.034 598.038 427.672 596.677 546.135 482.819C547.026 481.962 548.135 481.299 549.312 480.921C605.26 462.972 627.756 450.779 621.745 424.152C621.62 423.597 621.021 423.264 620.474 423.423C433.133 477.923 325.138 225.793 69.5102 428.782C68.467 429.61 66.8454 429.272 66.3467 428.036C65.6882 426.406 65.0447 424.767 64.4163 423.122C41.4841 363.066 40.085 296.916 60.4574 235.944C80.8297 174.972 121.713 122.95 176.141 88.7423C230.57 54.5344 295.175 40.257 358.95 48.3429C422.725 56.4287 481.723 86.3775 525.892 133.086C564.76 174.189 590.028 226.032 598.608 281.582C600.553 294.173 611.482 303.776 624.19 302.882C636.899 301.988 646.561 290.941 644.765 278.328C635.34 212.125 605.617 150.248 559.413 101.388C507.911 46.9235 439.117 12.0022 364.753 2.57377C290.389 -6.85462 215.057 9.79332 151.591 49.681C88.1261 89.5686 40.4547 150.228 16.6998 221.324C-7.05508 292.419 -5.42365 369.552 21.3161 439.579C48.0558 509.607 98.2495 568.196 163.345 605.365Z"
          fill="currentColor"
        />
        <path
          d="M476.016 306.5C475.699 323.461 475.109 352.107 462.68 369.456C462.219 370.099 461.435 370.391 460.672 370.184C437.135 363.779 384.902 329.86 323.5 322C173 307 176 367 173.016 306.5C173.016 222.829 240.844 155 324.516 155C408.187 155 477.5 227 476.016 306.5Z"
          fill="var(--brand-gold)"
          opacity="0.7"
        />
        <circle cx="623.5" cy="359.5" r="36.5" fill="var(--brand-teal)" opacity="0.85" />
      </svg>
    </div>
  );
}
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Aeternova beranda">
      <BrandMark />
      <span className="brand-wordmark">
        <T>{"AETERNOVA"}</T>
      </span>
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
      <span aria-hidden="true" />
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
    <div className="section-heading" data-reveal="">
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
          <div
            className="process-step"
            key={title}
            data-reveal=""
            style={{ transitionDelay: `${i * 55}ms` }}
          >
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
            <div
              className="value-card"
              key={title}
              data-reveal=""
              style={{ transitionDelay: `${i * 65}ms` }}
            >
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
      <div data-reveal="">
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
      <div data-reveal="">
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
      <div className="container" data-reveal="">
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
      <LogoArcWatermark className="cta-decoration" speed={-0.16} rotate={-10} />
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
    <section className="page-hero">
      <div className="container page-hero-inner">
        <Label>
          <T>{label}</T>
        </Label>
        <h1>
          <T>{title}</T>
        </h1>
        <p>
          <T>{copy}</T>
        </p>
      </div>
      <LogoArcWatermark className="page-hero-watermark" speed={0.14} rotate={6} />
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
