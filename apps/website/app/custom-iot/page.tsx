import { T } from "@/components/language";
import { LocalizedImage as Image } from "@/components/language";
import {
  PageHero,
  Button,
  Label,
  Process,
  FAQ,
  FinalCTA,
  JsonLd,
} from "@/components/ui";
import { site } from "@/lib/site";
import { metadata as meta } from "@/lib/metadata";
export const generateMetadata = () =>
  meta(
    "Custom IoT",
    "Sensor, dashboard, alert, dan otomasi untuk smart home, smart farming, energy monitoring, serta integrasi khusus.",
    "/custom-iot",
  );
export default function IoT() {
  return (
    <>
      <PageHero
        label="02 / CUSTOM IoT"
        title="Connect what matters. Automate what slows you down."
        copy="Dari sensor dan gateway hingga dashboard, alert, dan kontrol—Aeternova membangun sistem IoT sesuai lingkungan, proses, dan target operasional Anda."
      />
      <div className="container feature-photo" data-reveal="">
        <div
          className="parallax-media"
          data-parallax="0.32"
          data-parallax-max="40"
        >
          <Image
            src="/images/iot.jpg"
            alt="Detail sirkuit elektronik sebagai ilustrasi perangkat IoT"
            fill
            priority
            sizes="90vw"
          />
        </div>
        <Button href="/contact?service=iot">
          <T>{"Diskusikan Use Case"}</T>
        </Button>
        <span>
          <T>{"FOTO ILUSTRASI / CONNECTED TECHNOLOGY"}</T>
        </span>
      </div>
      <section className="container section split-section">
        <div>
          <Label>
            <T>{"BUILT AROUND YOUR OPERATIONS"}</T>
          </Label>
          <h2>
            <T>{" Bukan sekadar terhubung. "}</T>
            <br />
            <T>{" Benar-benar berguna. "}</T>
          </h2>
          <p>
            <T>
              {
                " Kami memulai dari masalah operasional, kemudian memilih sensor, konektivitas, dan tindakan yang relevan. "
              }
            </T>
          </p>
        </div>
        <div className="option-list">
          {[
            [
              "Smart Home",
              "Lighting, akses, sensor kebocoran, dan visibilitas energi untuk kenyamanan dan kontrol.",
            ],
            [
              "Smart Farming",
              "Sensor tanah dan cuaca, irigasi, kontrol pompa, serta peringatan berbasis kondisi lapangan.",
            ],
            [
              "Energy Monitoring",
              "Pengukuran, dashboard, dan threshold untuk memahami pola pemakaian dan anomali.",
            ],
            [
              "Remote Asset",
              "Telemetry, status perangkat, alert, dan perintah jarak jauh untuk aset tersebar.",
            ],
            [
              "Custom Automation",
              "Alur sensor → rule → actuator → audit log yang mengikuti proses spesifik Anda.",
            ],
          ].map(([t, d]) => (
            <div className="option-item" key={t}>
              <h3>
                <T>{t}</T>
              </h3>
              <p>
                <T>{d}</T>
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="light-panel">
        <div className="container section split-section">
          <div>
            <Label>
              <T>{"FEASIBILITY BEFORE COMPLEXITY"}</T>
            </Label>
            <h2>
              <T>{" Mulai kecil. "}</T>
              <br />
              <T>{" Validasi. Kembangkan. "}</T>
            </h2>
            <p>
              <T>
                {
                  " Discovery → feasibility → prototype/pilot → validation → deployment → maintenance. Setiap tahap memiliki pertanyaan yang harus dijawab. "
                }
              </T>
            </p>
          </div>
          <div className="option-list">
            {[
              [
                "Apa yang perlu diukur?",
                "Tentukan parameter, akurasi, frekuensi, serta kondisi lingkungan.",
              ],
              [
                "Apa yang harus terjadi otomatis?",
                "Definisikan aturan kontrol, siapa yang memiliki akses, dan bagaimana tindakan dicatat.",
              ],
              [
                "Bagaimana jika koneksi terputus?",
                "Bahas perilaku lokal, fail-safe, penyimpanan data, dan pemulihan saat daya atau internet kembali.",
              ],
              [
                "Sistem apa yang perlu terintegrasi?",
                "Petakan perangkat yang ada, protokol, kepemilikan data, serta batasan keamanan.",
              ],
            ].map(([t, d]) => (
              <div className="option-item" key={t}>
                <h3>
                  <T>{t}</T>
                </h3>
                <p>
                  <T>{d}</T>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Process />
      <FAQ iot />
      <FinalCTA />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Custom IoT Development & Integration",
          provider: { "@type": "Organization", name: site.name },
          url: `${site.url}/custom-iot`,
          description:
            "Discovery, perancangan, pilot, serta integrasi sensor, dashboard, dan otomasi.",
        }}
      />
    </>
  );
}
