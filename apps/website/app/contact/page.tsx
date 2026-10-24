import { T } from "@/components/language";
import { PageHero } from "@/components/ui";
import { LeadForm } from "@/components/lead-form";
import { site } from "@/lib/site";
import { metadata as meta } from "@/lib/metadata";
import { services, type Service } from "@/lib/lead";
export const generateMetadata = () =>
  meta(
    "Start a Project",
    "Mulai solar assessment, diskusi custom IoT, kemitraan, atau konsultasi kebutuhan teknologi Anda.",
    "/contact",
  );
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const initial =
    service && Object.hasOwn(services, service)
      ? (service as Service)
      : "solar";
  return (
    <>
      <PageHero
        label="LET’S START A CONVERSATION"
        title="Your next idea. Our next conversation."
        copy="Ceritakan kebutuhan Anda. Kami mulai dari pertanyaan yang tepat, lalu menyusun langkah yang realistis."
      />
      <div className="container contact-grid">
        <aside className="contact-aside">
          <h2>
            <T>{" Sistem yang tepat "}</T>
            <br />
            <T>{" dimulai dari konteks. "}</T>
          </h2>
          <p>
            <T>
              {
                " Gunakan beberapa menit untuk menjelaskan kebutuhan. Tidak perlu mengetahui semua detail teknis sekarang. "
              }
            </T>
          </p>
          <ul>
            <li>
              <T>{"01 — Pilih layanan yang dibutuhkan"}</T>
            </li>
            <li>
              <T>{"02 — Ceritakan kondisi dan tujuan"}</T>
            </li>
            <li>
              <T>{"03 — Lengkapi informasi kontak"}</T>
            </li>
          </ul>
          {site.email && (
            <a className="text-link" href={`mailto:${site.email}`}>
              <T>{site.email}</T>
              <T>{" ↗ "}</T>
            </a>
          )}
          {site.whatsapp && (
            <a
              className="text-link"
              href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Halo Aeternova, saya ingin berdiskusi tentang ${services[initial]}.`)}`}
            >
              <T>{" Diskusi via WhatsApp ↗ "}</T>
            </a>
          )}
          <p>
            <T>
              {
                " Wilayah layanan, jam operasional, dan kontak resmi sedang menunggu konfirmasi. Kesesuaian lokasi dibahas saat assessment. "
              }
            </T>
          </p>
        </aside>
        <LeadForm
          initialService={initial}
          deliveryEnabled={!!process.env.LEAD_WEBHOOK_URL}
        />
      </div>
    </>
  );
}
