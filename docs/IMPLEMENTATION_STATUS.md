# Cakupan implementasi

Implementasi mengikuti MVP dari dokumen yang diberikan. Domain contoh di dokumen diganti dengan `simulator.aeternova.id` sesuai permintaan. Dokumen asli di `docs/simulator` disimpan sebagai referensi; checklist asli tidak diubah agar tidak menyiratkan deployment sudah selesai.

| Referensi | Implementasi |
| --- | --- |
| README / PRD | Guest-first editor, contoh, akun, save/share, warning, report, auto-design |
| ARCHITECTURE / BLUEPRINT_DEVELOPMENT | npm workspaces; dua aplikasi Next; paket schema/catalog/engine/ui; adapter IndexedDB/Supabase |
| DATA_MODEL / SEED_EXAMPLE | Zod schemaVersion 1, node/edge/setting validation; seed dapat diimpor dengan normalisasi handle lama |
| COMPONENT_LIBRARY | 16 tipe komponen stabil dan 15 preset; typed port AC/DC, appliance weekday schedules |
| SIMULATION_ENGINE | 96 interval 15 menit, jadwal lintas tengah malam, topologi, efisiensi, batas inverter/baterai, import/export/curtailment/unserved |
| DESIGN_SYSTEM / UI_SPEC | Studio hijau/putih, local Inter, library/canvas/inspector/results, responsive mobile, dialog dan input berlabel |
| SECURITY | RLS owner, token acak 192-bit, snapshot read-only, revoke/expiry, API validation, optimistic revision, tanpa service-role browser |
| IMPLEMENTATION | Route landing/editor/examples/docs/projects/share/auth/API, reusable packages, local-first persistence |
| CHECKLIST | Alur guest, editing, engine, penyimpanan, aksesibilitas dan responsive diverifikasi lokal; cloud provider memerlukan environment |
| ROADMAP | MVP diterapkan; fitur lanjutan tetap roadmap, bukan fitur yang diklaim selesai |

Kontrol UI memakai HTML semantik, React Flow, Recharts dan CSS aplikasi; tidak menambahkan shadcn sebagai lapisan tambahan. Paket UI berbagi token/disclaimer/satuan; komponen editor khusus berada di aplikasi simulator.

## Batas model

- Analisis keseimbangan energi edukatif, bukan load-flow, perhitungan kabel/proteksi, MPPT/string sizing atau sertifikasi instalasi.
- Meter, kabel, fuse, breaker dan bus memengaruhi konektivitas; parameter engineering lanjutan didokumentasikan sebagai informasi, bukan simulasi kelistrikan lengkap.
- Kurva solar ilustratif, bukan data cuaca lokasi; tarif IDR contoh dapat diedit dan tidak diklaim sebagai tarif PLN terbaru.
- Monthly savings = estimasi harian × 30. Penyimpanan awal dijelaskan; unmet load tidak dihitung sebagai penghematan.
- Koneksi ambigu dengan komponen dibagi lintas inverter menghasilkan peringatan; bukan solver dispatch multi-inverter.
- Bukan PWA offline-installable. Guest data tersimpan lokal; asset aplikasi harus sudah dimuat.
- Simulator berbahasa Inggris; website corporate tetap bilingual Indonesia/English.

## Pengujian dan batas verifikasi

Unit tests mencakup determinisme, conservation, SOC, input invalid, jadwal, koneksi/topologi, inverter clipping dan rekomendasi. Database tests menjalankan migration aktual di PGlite dengan role anon/authenticated dan stub auth.uid: owner isolation, snapshot-only access, expiry/revoke, versions, stale revision dan idempotence.

Playwright menguji website bilingual dan simulator: guest workflow, koneksi invalid/valid, inspector, undo/redo/duplicate, example, auto-design, share read-only dengan respons API fixture, storage refresh, JSON download, report, error cloud, responsive 360–1440 px, dan automated axe checks. Pemeriksaan otomatis aksesibilitas tidak menggantikan audit manual screen reader lengkap.

Login Google/email dan save/share pada Supabase hosting belum diverifikasi karena kredensial layanan belum diisi. Ikuti `docs/DEPLOYMENT.md` untuk aktivasi dan smoke test produksi. Integrasi roadmap weather/geolocation, advanced electrical engineering, CRM dan kolaborasi realtime belum diterapkan.

## Hasil verifikasi workspace — 29 September 2026

- ESLint dan TypeScript seluruh workspace: lulus.
- Vitest: 15 pengujian engine/schema/database lulus.
- Playwright website: 26 pengujian lulus.
- Playwright simulator: 14 pengujian lulus, termasuk drag/drop, multiselect dan impor dengan konfirmasi penggantian.
- Production build kedua aplikasi Next.js: lulus menggunakan Turbopack dan font lokal.
- Audit dependency produksi: 0 kerentanan terlapor saat pemeriksaan.
- Tampilan editor contoh diperiksa secara visual pada desktop; automated responsive checks mencakup 360, 390, 768, 1024 dan 1440 px.
