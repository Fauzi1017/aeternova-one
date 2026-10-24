# Aeternova monorepo

Website corporate bilingual Indonesia/English dan aplikasi Solar Simulator dalam satu npm workspace. Target produksi simulator: **https://simulator.aeternova.id**. Konfigurasi domain dan layanan cloud belum diterapkan ke akun hosting.

## Jalankan lokal

Gunakan Node.js 22+ dan npm. Jalankan instalasi dari root repository:

```sh
npm ci
cp apps/website/.env.example apps/website/.env.local
cp apps/simulator/.env.example apps/simulator/.env.local
npm run dev
```

- Website: http://localhost:3000
- Simulator: http://localhost:3001
- Editor: http://localhost:3001/simulator

Untuk kompilasi development yang lebih cepat di Windows, simpan working copy di SSD, bukan HDD. Peringatan `Slow filesystem detected` dari Next.js adalah peringatan performa, bukan kegagalan aplikasi. Biarkan direktori `.next` di dalam setiap app agar Turbopack dapat menemukan dependensi workspace.

Guest editor tidak memerlukan Supabase. Jika port sudah digunakan, gunakan server yang berjalan atau hentikan proses tersebut sebelum menjalankan kembali. `npm run dev:website` dan `npm run dev:simulator` menjalankan aplikasi secara terpisah.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `apps/website` | Website corporate bilingual, layanan, portfolio, artikel, formulir |
| `apps/simulator` | Landing, editor visual, contoh, dokumentasi, akun, API cloud |
| `packages/schema` | Dokumen versi 1, validasi komponen dan pengaturan |
| `packages/component-catalog` | Definisi komponen, preset, port dan aturan koneksi |
| `packages/simulation-engine` | Simulasi deterministik 96 interval, rekomendasi, peringatan |
| `packages/ui` | Token merek, satuan dan disclaimer bersama |
| `supabase/migrations` | Tabel, RLS, RPC save/version/share |
| `docs/simulator` | Dokumen spesifikasi asli pengguna |
| `tests` | Unit, database PostgreSQL lokal, browser website dan simulator |

Website tetap menyediakan bahasa Indonesia/English. Antarmuka simulator menggunakan bahasa Inggris sesuai spesifikasi UI yang diberikan; mata uang IDR dan zona waktu Asia/Jakarta.

## Fitur simulator

Canvas drag/drop, pan/zoom, multiselect, undo/redo, duplicate/delete, koneksi port dan alternatif selector keyboard. Inspector memvalidasi pengaturan serta jadwal beban. Simulasi menampilkan solar/load/grid/battery, SOC, biaya ilustratif, peringatan, dan timeline. Penyimpanan guest otomatis memakai IndexedDB dengan fallback localStorage. JSON import/export dan laporan cetak/PDF tersedia.

Cloud adapter menyediakan email magic link/Google, proyek akun, versi, optimistic concurrency, snapshot read-only dengan expiry/revoke, dan duplikasi setelah login. Aktifkan Supabase sebelum memakai fitur cloud. Tidak ada service-role key dalam aplikasi.

Hasil merupakan estimasi edukatif energi, bukan desain kelistrikan tersertifikasi. Cuaca memakai kurva contoh; tarif dapat diubah pengguna. Estimasi bulanan mengalikan satu hari dengan 30 dan mencakup energi baterai awal. Detail keterbatasan tersedia di halaman `/docs` dan laporan.

## Verifikasi

```sh
npm run lint
npm run typecheck
npm test
npm run build
# Dengan kedua server lokal berjalan:
npm run test:e2e
```

Instal browser pengujian bila belum tersedia: `npx playwright install chromium`.

`TEST_BASE_URL` dan `SIMULATOR_TEST_URL` mengubah target Playwright. Test simulator default mengasumsikan Supabase belum dikonfigurasi. Test RLS menjalankan migration asli di PostgreSQL WASM (PGlite) dengan stub `auth.uid`; ini bukan pengujian layanan Supabase/Google yang sesungguhnya.

Untuk production lokal, jalankan `npm run start:website` dan `npm run start:simulator` setelah build; hentikan dev server pada port yang sama terlebih dahulu.

Lihat [panduan deployment](docs/DEPLOYMENT.md) dan [cakupan implementasi](docs/IMPLEMENTATION_STATUS.md).
