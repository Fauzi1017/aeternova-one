import { T } from "@/components/language";
import { PageHero, Values, Process, Label, FinalCTA } from "@/components/ui";
import { Ecosystem } from "@/components/ecosystem";
import { metadata as meta } from "@/lib/metadata";
export const generateMetadata = () =>
  meta(
    "About",
    "Aeternova menghubungkan energi surya, hardware, dan software melalui pendekatan engineering yang terukur.",
    "/about",
  );
export default function About() {
  return (
    <>
      <PageHero
        label="ABOUT AETERNOVA"
        title="Powering what comes next."
        copy="Energi lebih mandiri. Sistem lebih cerdas. Kami merancang teknologi di sekitar kebutuhan orang yang menggunakannya."
      />
      <section className="container section split-section">
        <div>
          <Label>
            <T>{"OUR PURPOSE"}</T>
          </Label>
          <h2>
            <T>{" Membuat teknologi "}</T>
            <br />
            <T>{" bekerja bersama Anda. "}</T>
          </h2>
        </div>
        <div>
          <p>
            <T>
              {
                " Aeternova berfokus pada solar energy dan intelligent systems: dua kapabilitas yang saling melengkapi untuk rumah, bisnis, pertanian, serta kebutuhan operasional. "
              }
            </T>
          </p>
          <p>
            <T>
              {
                " Kami memulai dengan memahami kebutuhan, kemudian menghubungkan perancangan sistem, hardware, software, dan monitoring. Lingkup, batasan, serta ekspektasi dibahas secara transparan. "
              }
            </T>
          </p>
          <p>
            <T>
              {
                " Informasi tim, cakupan wilayah, sertifikasi, dan dokumentasi perusahaan akan ditambahkan setelah verifikasi. Tidak ada klaim kemitraan atau sertifikasi yang belum dikonfirmasi. "
              }
            </T>
          </p>
        </div>
      </section>
      <Values />
      <Ecosystem />
      <Process />
      <FinalCTA />
    </>
  );
}
