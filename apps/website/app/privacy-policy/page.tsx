import { T } from "@/components/language";
import { PageHero } from "@/components/ui";
import { metadata as meta } from "@/lib/metadata";
export const generateMetadata = () =>
  meta(
    "Privacy Policy",
    "Pemberitahuan privasi form konsultasi Aeternova. Draf untuk tinjauan dan persetujuan pemilik bisnis.",
    "/privacy-policy",
  );
export default function Privacy() {
  return (
    <>
      <PageHero
        label="PRIVACY & YOUR DATA"
        title="Data Anda, dengan tujuan yang jelas."
        copy="Pemberitahuan privasi untuk penggunaan website dan form konsultasi."
      />
      <article className="article-body" style={{ paddingTop: 0 }}>
        <div className="privacy-banner">
          <T>
            {
              " Draf — memerlukan tinjauan legal dan persetujuan pemilik bisnis sebelum publikasi. "
            }
          </T>
        </div>
        <h2>
          <T>{"Data yang diminta"}</T>
        </h2>
        <p>
          <T>
            {
              " Form meminta kontak, lokasi proyek, dan informasi kebutuhan agar permintaan dapat dipahami. Jangan masukkan nomor identitas, data keuangan sensitif, kata sandi, atau informasi rahasia. "
            }
          </T>
        </p>
        <h2>
          <T>{"Penggunaan data"}</T>
        </h2>
        <p>
          <T>
            {
              " Jika integrasi pengiriman telah diaktifkan, data dikirim ke tujuan lead yang dikonfigurasi untuk menindaklanjuti konsultasi. Data tidak digunakan untuk newsletter melalui website ini. "
            }
          </T>
        </p>
        <h2>
          <T>{"Mode preview"}</T>
        </h2>
        <p>
          <T>
            {
              " Jika tujuan lead belum tersedia, server hanya memvalidasi isian lalu mengembalikan ringkasan yang dapat Anda unduh. Tidak ada konfirmasi palsu bahwa pesan telah diterima tim. Isian disimpan dalam memori halaman, bukan local storage, dan akan hilang ketika halaman dimuat ulang. "
            }
          </T>
        </p>
        <h2>
          <T>{"Penyimpanan & penyedia layanan"}</T>
        </h2>
        <p>
          <T>
            {
              " Tujuan pemrosesan, penyedia hosting/CRM, masa retensi, penanggung jawab data, serta prosedur penghapusan harus diisi dan disetujui pemilik bisnis sebelum peluncuran publik. Log infrastruktur dapat merekam data teknis koneksi; pengaturannya harus ditinjau saat deployment. "
            }
          </T>
        </p>
        <h2>
          <T>{"Analitik & cookie"}</T>
        </h2>
        <p>
          <T>
            {
              " Integrasi analitik belum aktif. Website tidak mengirim isi form ke analitik dan tidak memasang cookie pemasaran. Integrasi analitik di masa depan harus memakai persetujuan yang sesuai. "
            }
          </T>
        </p>
        <p>
          <T>
            {
              "Cookie preferensi aeternova-locale menyimpan pilihan bahasa selama satu tahun. Cookie ini tidak berisi isian form dan tidak digunakan untuk pemasaran."
            }
          </T>
        </p>
        <h2>
          <T>{"Permintaan terkait data"}</T>
        </h2>
        <p>
          <T>
            {
              " Kontak resmi untuk akses, koreksi, penghapusan, dan pertanyaan privasi masih menunggu konfirmasi pemilik bisnis. Jangan gunakan preview untuk mengirim data pribadi riil sebelum kontak dan kebijakan final tersedia. "
            }
          </T>
        </p>
      </article>
    </>
  );
}
