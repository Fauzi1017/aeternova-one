import { T } from "@/components/language";
import { LocalizedLink as Link } from "@/components/language";
import { LocalizedImage as Image } from "@/components/language";
import { FolderOpen, Check } from "lucide-react";
import { articles, projects } from "@/lib/site";
import { Button } from "./ui";
export function ProjectListing({ category }: { category: string }) {
  const filtered = projects.filter(
    (p) => category === "All" || p.solution === category,
  );
  return (
    <>
      <div className="chips" aria-label="Filter jenis proyek">
        {["All", "Solar Energy", "Custom IoT"].map((c) => (
          <Link
            key={c}
            href={
              c === "All"
                ? "/projects"
                : `/projects?category=${encodeURIComponent(c)}`
            }
            className={`chip ${c === category ? "active" : ""}`}
            aria-current={c === category ? "true" : undefined}
          >
            {c === category && <Check size={13} />}
            <T> </T>
            <T>{c === "All" ? "Semua proyek" : c}</T>
          </Link>
        ))}
      </div>
      {filtered.length ? (
        <div className="insight-grid">
          {filtered.map((p) => (
            <Link
              className="insight-card"
              href={`/projects/${p.slug}`}
              key={p.slug}
            >
              <div className="insight-image">
                <Image
                  src={p.image}
                  alt={p.alt}
                  fill
                  sizes="(max-width:700px) 90vw,33vw"
                />
              </div>
              <span className="article-category">
                <T>{p.solution}</T>
              </span>
              <h3>
                <T>{p.title}</T>
              </h3>
              <p>
                <T>{p.challenge}</T>
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <FolderOpen size={40} />
          <span className="status-label">
            <T>{" PROJECT DOCUMENTATION COMING SOON "}</T>
          </span>
          <h2>
            <T>
              {category === "All"
                ? "Cerita nyata sedang disiapkan."
                : `Dokumentasi ${category} belum tersedia.`}
            </T>
          </h2>
          <p>
            <T>
              {
                " Kami hanya menampilkan proyek dengan data dan izin publikasi yang terverifikasi. Sementara itu, kenali proses kami atau diskusikan kebutuhan Anda. "
              }
            </T>
          </p>
          <Button href="/about#process">
            <T>{"Lihat Cara Kami Bekerja"}</T>
          </Button>
        </div>
      )}
    </>
  );
}
export function ArticleListing({ category }: { category: string }) {
  const filtered = articles.filter(
    (a) => category === "All" || a.category === category,
  );
  return (
    <>
      <div className="chips" aria-label="Kategori artikel">
        {["All", ...new Set(articles.map((a) => a.category))].map((c) => (
          <Link
            key={c}
            href={
              c === "All"
                ? "/insights"
                : `/insights?category=${encodeURIComponent(c)}`
            }
            className={`chip ${c === category ? "active" : ""}`}
            aria-current={c === category ? "true" : undefined}
          >
            {c === category && <Check size={13} />}
            <T> </T>
            <T>{c === "All" ? "Semua insights" : c}</T>
          </Link>
        ))}
      </div>
      <div className="insight-grid">
        {filtered.map((a) => (
          <Link
            className="insight-card"
            href={`/insights/${a.slug}`}
            key={a.slug}
          >
            <div className="insight-image">
              <Image
                src={a.image}
                alt={`Foto ilustrasi ${a.category}`}
                fill
                sizes="(max-width:700px) 90vw,33vw"
              />
            </div>
            <span className="article-category">
              <T>{a.category}</T>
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
      {!filtered.length && (
        <div className="empty-state">
          <h2>
            <T>{"Belum ada artikel di kategori ini."}</T>
          </h2>
          <Button href="/insights">
            <T>{"Lihat Semua Insights"}</T>
          </Button>
        </div>
      )}
    </>
  );
}
