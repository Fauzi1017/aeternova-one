import { T } from "@/components/language";
import { LocalizedImage as Image } from "@/components/language";
import { LocalizedLink as Link } from "@/components/language";
import { notFound } from "next/navigation";
import { articles, site } from "@/lib/site";
import { metadata as meta } from "@/lib/metadata";
import { PageHero, JsonLd, Button, Label } from "@/components/ui";
export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  return a
    ? meta(a.title, a.excerpt, `/insights/${slug}`)
    : { title: "Artikel tidak ditemukan" };
}
export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  if (!a) notFound();
  return (
    <>
      <PageHero
        label={a.category.toUpperCase()}
        title={a.title}
        copy={a.excerpt}
      />
      <div className="container">
        <div className="article-cover">
          <Image
            src={a.image}
            alt={`Foto ilustrasi ${a.category}`}
            fill
            priority
            sizes="90vw"
          />
        </div>
        <div className="article-meta">
          <Link href="/insights">
            <T>{"← Semua insights"}</T>
          </Link>
          <span>
            <T>{"Panduan edukasi • Aeternova"}</T>
          </span>
          <span>
            <T>{"3 menit baca"}</T>
          </span>
        </div>
      </div>
      <article className="article-body">
        {a.body.map((s) => (
          <section key={s.heading}>
            <h2>
              <T>{s.heading}</T>
            </h2>
            <p>
              <T>{s.text}</T>
            </p>
          </section>
        ))}
        <p style={{ marginTop: 35, fontSize: 13 }}>
          <T>
            {
              " Panduan ini bersifat umum. Desain akhir harus mengikuti assessment lokasi dan kebutuhan proyek. "
            }
          </T>
        </p>
        <Button
          href={`/contact?service=${a.category === "IoT field notes" ? "iot" : "solar"}`}
        >
          <T>{" Diskusikan Kebutuhan Anda "}</T>
        </Button>
        <div style={{ marginTop: 60 }}>
          <Label>
            <T>{"READ NEXT"}</T>
          </Label>
          {articles
            .filter((b) => b.slug !== a.slug)
            .slice(0, 2)
            .map((b) => (
              <div className="option-item" key={b.slug}>
                <Link className="text-link" href={`/insights/${b.slug}`}>
                  <T>{b.title}</T>
                  <T>{" ↗ "}</T>
                </Link>
              </div>
            ))}
        </div>
      </article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.excerpt,
          image: `${site.url}${a.image}`,
          mainEntityOfPage: `${site.url}/insights/${slug}`,
          publisher: { "@type": "Organization", name: site.name },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Insights",
              item: `${site.url}/insights`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: a.title,
              item: `${site.url}/insights/${slug}`,
            },
          ],
        }}
      />
    </>
  );
}
