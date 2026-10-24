import { T } from "@/components/language";
import { LocalizedImage as Image } from "@/components/language";
import { notFound } from "next/navigation";
import { projects, site } from "@/lib/site";
import { metadata as meta } from "@/lib/metadata";
import { PageHero, FinalCTA, JsonLd } from "@/components/ui";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return p
    ? meta(p.title, p.challenge, `/projects/${slug}`)
    : { title: "Proyek tidak ditemukan" };
}
export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <>
      <PageHero
        label={`${p.solution} / ${p.region} / ${p.year}`}
        title={p.title}
        copy={p.challenge}
      />
      <div className="container article-cover">
        <Image src={p.image} alt={p.alt} fill sizes="90vw" priority />
      </div>
      <article className="article-body">
        {[
          ["Tantangan", p.challenge],
          ["Arsitektur & solusi", p.architecture],
          ["Implementasi", p.delivery],
          ["Hasil terverifikasi", p.outcome],
        ].map(([t, d]) => (
          <section key={t}>
            <h2>
              <T>{t}</T>
            </h2>
            <p>
              <T>{d}</T>
            </p>
          </section>
        ))}
      </article>
      <FinalCTA />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Projects",
              item: `${site.url}/projects`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: p.title,
              item: `${site.url}/projects/${slug}`,
            },
          ],
        }}
      />
    </>
  );
}
