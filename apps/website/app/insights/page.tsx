import { PageHero, FinalCTA } from "@/components/ui";
import { ArticleListing } from "@/components/listings";
import { metadata as meta } from "@/lib/metadata";
export const generateMetadata = () =>
  meta(
    "Insights",
    "Panduan solar, energy monitoring, dan custom IoT untuk membantu keputusan proyek Anda.",
    "/insights",
  );
export default async function Insights({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "All" } = await searchParams;
  return (
    <>
      <PageHero
        label="INSIGHTS & IDEAS"
        title="A little knowledge. A better next step."
        copy="Panduan dasar untuk memahami pilihan energi dan teknologi. Baca, tanyakan, lalu tentukan langkah yang sesuai untuk Anda."
      />
      <section className="container listing-section">
        <ArticleListing category={category} />
      </section>
      <FinalCTA />
    </>
  );
}
