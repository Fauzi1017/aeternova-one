import { PageHero, FinalCTA } from "@/components/ui";
import { ProjectListing } from "@/components/listings";
import { metadata as meta } from "@/lib/metadata";
export const generateMetadata = () =>
  meta(
    "Projects",
    "Dokumentasi proyek solar energy dan custom IoT yang telah diverifikasi.",
    "/projects",
  );
export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "All" } = await searchParams;
  return (
    <>
      <PageHero
        label="OUR WORK"
        title="Real challenges. Thoughtful solutions."
        copy="Setiap proyek berawal dari konteks yang berbeda. Di sini, kami mendokumentasikan tantangan, keputusan desain, dan hasil yang dapat diverifikasi."
      />
      <section className="container listing-section">
        <ProjectListing category={category} />
      </section>
      <FinalCTA />
    </>
  );
}
