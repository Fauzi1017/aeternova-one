export const site = {
  name: "Aeternova",
  simulator: new URL(
    "/simulator",
    process.env.NEXT_PUBLIC_SIMULATOR_URL ||
      (process.env.NODE_ENV === "development"
        ? "http://localhost:3001"
        : "https://simulator.aeternova.id"),
  ).href,
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  poster: "/images/solar-hero.jpg",
  mp4: process.env.NEXT_PUBLIC_HERO_MP4 || "",
  webm: process.env.NEXT_PUBLIC_HERO_WEBM || "",
};
export const nav = [
  ["Solutions", "/#solutions"],
  ["Solar Energy", "/solar-energy"],
  ["Solar Studio", site.simulator],
  ["Custom IoT", "/custom-iot"],
  ["Projects", "/projects"],
  ["About", "/about"],
  ["Insights", "/insights"],
  ["Contact", "/contact"],
];
export const processSteps = [
  [
    "Discovery",
    "Kami mendengarkan kebutuhan, tujuan, dan batasan proyek Anda.",
  ],
  [
    "Site & needs assessment",
    "Profil beban, kondisi lokasi, konektivitas, dan proses operasional dipetakan.",
  ],
  [
    "System design",
    "Arsitektur sistem, komponen, lingkup, dan proposal disusun dengan jelas.",
  ],
  [
    "Installation & integration",
    "Hardware dan software diimplementasikan sebagai satu sistem.",
  ],
  [
    "Testing & handover",
    "Fungsi diuji, hasil didokumentasikan, dan pengguna mendapat panduan.",
  ],
  [
    "Monitoring & support",
    "Monitoring dan rencana perawatan disepakati sesuai lingkup proyek.",
  ],
];
export const values = [
  [
    "Designed around real needs",
    "Profil beban dan kondisi lapangan menjadi dasar desain. Bukan paket yang dipaksakan.",
  ],
  [
    "Integrated hardware & software",
    "Panel, sensor, perangkat, dan dashboard bekerja sebagai satu ekosistem.",
  ],
  [
    "Scalable system architecture",
    "Mulai dari kebutuhan hari ini, dengan jalur pengembangan yang terencana.",
  ],
  [
    "Long-term technical support",
    "Dokumentasi, handover, dan rencana perawatan menjadi bagian dari pembahasan proyek.",
  ],
];
export const faqs = [
  [
    "Apakah sistem 500 W terlalu kecil?",
    "Tidak selalu. Sistem mulai 500 W dapat menjadi titik awal untuk beban tertentu. Kesesuaiannya ditentukan oleh konsumsi energi, daya puncak, dan jam operasi; bukan kapasitas panel saja.",
  ],
  [
    "Apakah panel surya tetap bekerja saat mendung?",
    "Panel tetap dapat menghasilkan energi, tetapi output berkurang mengikuti intensitas cahaya. Perancangan mempertimbangkan variasi cuaca dan kebutuhan cadangan.",
  ],
  [
    "Apakah solar tetap menyala saat listrik PLN padam?",
    "Sistem on-grid biasa akan berhenti saat jaringan padam. Backup memerlukan konfigurasi yang sesuai, seperti hybrid dengan baterai dan pengamanan yang dirancang untuk beban prioritas.",
  ],
  [
    "Berapa biaya dan penghematan sistem?",
    "Biaya dan potensi penghematan baru dapat dinilai setelah profil beban, lokasi, konfigurasi, serta lingkup pekerjaan tersedia. Kami tidak menjanjikan angka sebelum assessment.",
  ],
  [
    "Apakah IoT bisa bekerja tanpa internet?",
    "Kontrol lokal dan penyimpanan sementara dapat dirancang sesuai kebutuhan. Perilaku saat koneksi atau daya terputus dibahas sejak discovery dan diuji dalam pilot.",
  ],
  [
    "Bagaimana keamanan dan perawatan sistem IoT?",
    "Hak akses, kepemilikan data, koneksi terlindungi, pembaruan perangkat, serta kondisi fail-safe dibahas dalam desain. Lingkup dukungan dan tanggung jawab disepakati dalam proposal.",
  ],
];
export type Project = {
  slug: string;
  title: string;
  solution: "Solar Energy" | "Custom IoT";
  useCase: string;
  region: string;
  year: number;
  challenge: string;
  architecture: string;
  delivery: string;
  outcome: string;
  image: string;
  alt: string;
};
export const projects: Project[] = [];
export type Article = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  image: string;
  body: { heading: string; text: string }[];
};
export const articles: Article[] = [
  {
    slug: "memahami-kebutuhan-solar",
    title: "Sebelum memilih panel, pahami kebutuhan energi Anda.",
    category: "Solar 101",
    excerpt:
      "Kapasitas bukan satu-satunya angka yang penting. Mulai dari beban dan pola pemakaian.",
    image: "/images/solar-hero.jpg",
    body: [
      {
        heading: "Mulai dari perangkat yang digunakan",
        text: "Catat daya setiap perangkat, jumlah unit, dan lama pemakaian harian. Daya dalam watt menunjukkan kebutuhan sesaat, sedangkan energi dalam watt-hour menunjukkan pemakaian sepanjang waktu.",
      },
      {
        heading: "Bedakan kebutuhan siang dan malam",
        text: "Panel menghasilkan energi saat ada cahaya. Penggunaan malam hari perlu dipenuhi jaringan atau penyimpanan energi yang dirancang sesuai kebutuhan. Tentukan juga perangkat prioritas ketika terjadi pemadaman.",
      },
      {
        heading: "Periksa kondisi lokasi",
        text: "Luas bidang pemasangan, bayangan, arah, struktur, serta akses perawatan memengaruhi desain. Assessment lokasi diperlukan sebelum menentukan kapasitas dan komponen akhir.",
      },
    ],
  },
  {
    slug: "on-grid-off-grid-hybrid",
    title: "On-grid, off-grid, atau hybrid: mulai dari tujuan Anda.",
    category: "Solar 101",
    excerpt:
      "Tiga konfigurasi, kebutuhan berbeda. Kenali peran jaringan dan baterai.",
    image: "/images/energy.jpg",
    body: [
      {
        heading: "On-grid: bekerja bersama jaringan",
        text: "Sistem terhubung ke jaringan listrik. Konfigurasi biasa tidak menyediakan backup saat jaringan padam. Kesesuaian sambungan dan ketentuan setempat harus diperiksa dalam assessment.",
      },
      {
        heading: "Off-grid: mandiri dari jaringan",
        text: "Sistem dirancang untuk kebutuhan di luar jaringan, dengan keseimbangan sumber energi, penyimpanan, dan beban. Beban prioritas serta kondisi cuaca menjadi pertimbangan utama.",
      },
      {
        heading: "Hybrid: menggabungkan sumber energi",
        text: "Konfigurasi hybrid dapat menggabungkan panel, jaringan, dan baterai. Kemampuan backup bergantung pada inverter, rangkaian proteksi, serta desain beban yang dipilih.",
      },
    ],
  },
  {
    slug: "kapan-memilih-custom-iot",
    title: "Ketika perangkat biasa belum menjawab kebutuhan.",
    category: "IoT field notes",
    excerpt:
      "Dari masalah operasional menuju sensor, data, dan tindakan yang tepat.",
    image: "/images/iot.jpg",
    body: [
      {
        heading: "Definisikan keputusan yang ingin diperbaiki",
        text: "Mulailah dari masalah: apa yang perlu diukur, siapa yang membutuhkan informasi, dan tindakan apa yang harus mengikuti data tersebut. Dashboard saja belum tentu menyelesaikan masalah.",
      },
      {
        heading: "Validasi dalam pilot",
        text: "Uji sensor, konektivitas, akurasi, dan alur kerja dalam skala terbatas. Tentukan kriteria keberhasilan serta perilaku aman ketika listrik atau jaringan tidak tersedia.",
      },
      {
        heading: "Rencanakan masa pakai sistem",
        text: "Dokumentasi, hak akses, kepemilikan data, pembaruan firmware, dan penggantian perangkat perlu direncanakan sejak awal. Custom IoT sesuai ketika kebutuhan integrasi dan operasional memang menuntut solusi khusus.",
      },
    ],
  },
  {
    slug: "memahami-energy-monitoring",
    title: "Data energi yang membantu mengambil keputusan.",
    category: "Energy monitoring",
    excerpt: "Kenali pola pemakaian sebelum memutuskan apa yang perlu diubah.",
    image: "/images/energy.jpg",
    body: [
      {
        heading: "Ukur pada titik yang relevan",
        text: "Monitoring dapat dilakukan di sumber utama atau kelompok beban tertentu. Pilih titik ukur berdasarkan keputusan yang ingin dibuat, dengan instalasi oleh tenaga yang kompeten.",
      },
      {
        heading: "Baca pola, bukan angka sesaat",
        text: "Bandingkan pemakaian berdasarkan waktu operasional dan aktivitas. Lonjakan sesaat perlu konteks; tren berulang dapat membantu menemukan peluang perbaikan.",
      },
      {
        heading: "Hubungkan data dengan tindakan",
        text: "Ambang peringatan, laporan, dan evaluasi berkala membuat data lebih berguna. Monitoring membantu identifikasi, tetapi tidak otomatis menjamin penghematan.",
      },
    ],
  },
];
