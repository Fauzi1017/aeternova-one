# Deployment dua aplikasi

Target website utama `aeternova.id`; aplikasi terpisah `simulator.aeternova.id`. Keduanya dibangun dari satu repository dan memiliki environment masing-masing. DNS/deployment belum dijalankan dari workspace ini.

## Build dan hosting

Buat dua project Next.js pada hosting yang mendukung npm workspaces, masing-masing dengan root `apps/website` dan `apps/simulator`. Pastikan build memiliki akses ke root lockfile dan `packages/*` (pada Vercel, aktifkan penyertaan source di luar root aplikasi). Jalankan instalasi dari root monorepo dengan `npm ci`; perintah build masing-masing dari root adalah:

```sh
npm run build -w @aeternova/website
npm run build -w @aeternova/simulator
```

Jika working directory build sudah berada di folder aplikasi, gunakan `npm run build`. Gunakan preset Next.js; jangan deploy sebagai static export karena auth/API membutuhkan runtime Node. Simulator menggunakan `transpilePackages` untuk shared source TypeScript. PGlite hanya dependency pengujian, bukan database aplikasi produksi.

Tambahkan `simulator.aeternova.id` sebagai custom domain project simulator. Masukkan record DNS yang diberikan dashboard hosting, lalu tunggu validasi domain dan HTTPS. Jangan menebak alamat CNAME/IP.

## Environment produksi

Website: salin daftar variabel dari `apps/website/.env.example`; set `NEXT_PUBLIC_SIMULATOR_URL=https://simulator.aeternova.id`, serta URL canonical dan integrasi formulir website sesuai akun.

Simulator:

```dotenv
NEXT_PUBLIC_APP_URL=https://simulator.aeternova.id
NEXT_PUBLIC_WEBSITE_URL=https://aeternova.id
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

Variabel `NEXT_PUBLIC_*` dibundel saat build: rebuild setelah perubahan. Jangan menggunakan service-role key sebagai anon key. Tanpa Supabase, guest editor tetap berjalan dan fitur akun menampilkan status belum terhubung.

## Supabase

1. Buat project Supabase khusus simulator dan jalankan `supabase/migrations/202609280001_simulator.sql` sekali pada database baru melalui SQL editor. Migrasi membuat tabel, RLS, grant dan RPC; jangan menjalankannya berulang pada schema yang sudah ada.
2. Ambil URL dan public anon key ke environment simulator.
3. Pada Auth, set Site URL ke `https://simulator.aeternova.id`. Allowlist callback `https://simulator.aeternova.id/auth/callback` dan `http://localhost:3001/auth/callback` untuk development.
4. Aktifkan email magic link dan konfigurasi pengiriman email produksi. Jika memakai Google, aktifkan provider beserta client credentials dan callback provider Supabase yang ditampilkan dashboard. Jangan menaruh client secret di browser.
5. Deploy ulang, lalu uji email/Google dari perangkat nyata. Permintaan Save menyimpan salinan lokal sebelum sign-in; setelah kembali, proyek disimpan hanya bila ada aksi Save yang tertunda.

## Verifikasi sebelum peluncuran

- Login/logout, penyimpanan guest ke akun, dashboard dan penghapusan proyek.
- Dua akun berbeda tidak dapat membaca/mengubah proyek atau versi satu sama lain.
- Dua tab menyunting proyek: tab lama mendapat konflik, draft tetap dapat diekspor.
- Link share hanya membuka snapshot; perubahan proyek tidak mengubah snapshot sebelumnya.
- Expiry dan Disable sharing menutup akses; pengguna anonim tidak dapat menulis; Duplicate meminta login.
- Website Indonesia/English, link simulator, refresh guest, JSON export/import, laporan print/PDF, mobile.
- Domain canonical/HTTPS dan callback login sesuai host produksi.

API memiliki validasi payload, batas 500 KB, pemeriksaan origin, dan rate limit per proses. Untuk deployment multi-instance, tambahkan rate limit terpusat atau aturan edge hosting pada `/api/*` dan `/auth/callback`; limiter lokal tidak merupakan batas global. Konfigurasikan retensi proyek/versi, backup, monitoring error, dan kebijakan privasi operasional sesuai layanan yang diaktifkan.

Pengujian lokal mencakup database PostgreSQL dengan RLS aktual. Provider login, email delivery, DNS/TLS dan database Supabase hosting tetap harus diuji setelah environment tersedia.
