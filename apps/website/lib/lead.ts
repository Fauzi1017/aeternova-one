export type Service = "solar" | "iot" | "partnership" | "general";
export type Field = {
  name: string;
  label: string;
  type?: string;
  options?: string[];
  required?: boolean;
  full?: boolean;
};
export const services: Record<Service, string> = {
  solar: "Solar Assessment",
  iot: "Custom IoT",
  partnership: "Partnership",
  general: "Konsultasi Umum",
};
export function steps(service: Service): { title: string; fields: Field[] }[] {
  const context: Field[] = [
    { name: "location", label: "Kota / kabupaten", required: true },
    {
      name: "timeline",
      label: "Rencana waktu proyek",
      required: true,
      options: [
        "Masih eksplorasi",
        "1–3 bulan",
        "3–6 bulan",
        "Lebih dari 6 bulan",
      ],
    },
  ];
  const contact: Field[] = [
    { name: "name", label: "Nama lengkap", required: true },
    { name: "company", label: "Perusahaan (opsional)" },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "phone", label: "Nomor WhatsApp", type: "tel", required: true },
    {
      name: "contactTime",
      label: "Waktu dihubungi (opsional)",
      options: ["Pagi", "Siang", "Sore", "Fleksibel"],
    },
    { name: "budget", label: "Kisaran anggaran (opsional)" },
  ];
  if (service === "solar")
    return [
      {
        title: "Ceritakan lokasi Anda",
        fields: [
          {
            name: "property",
            label: "Jenis properti",
            required: true,
            options: [
              "Rumah",
              "UMKM / toko",
              "Komersial / industri",
              "Pertanian",
              "Lainnya",
            ],
          },
          ...context,
          {
            name: "ownership",
            label: "Status kepemilikan",
            required: true,
            options: [
              "Milik sendiri",
              "Sewa / izin pemilik diperlukan",
              "Lainnya",
            ],
          },
        ],
      },
      {
        title: "Pahami pemakaian energi",
        fields: [
          {
            name: "bill",
            label: "Tagihan bulanan",
            required: true,
            options: [
              "Di bawah Rp500 ribu",
              "Rp500 ribu–Rp1 juta",
              "Rp1–3 juta",
              "Di atas Rp3 juta",
              "Belum tahu",
            ],
          },
          {
            name: "capacity",
            label: "Daya PLN (VA)",
            required: true,
            options: [
              "450–900 VA",
              "1.300–2.200 VA",
              "3.500–5.500 VA",
              "Di atas 5.500 VA",
              "Tidak ada PLN",
              "Belum tahu",
            ],
          },
          {
            name: "usage",
            label: "Pemakaian dominan",
            required: true,
            options: ["Siang", "Malam", "Sepanjang hari", "Belum tahu"],
          },
          {
            name: "outage",
            label: "Frekuensi pemadaman",
            required: true,
            options: [
              "Jarang",
              "Beberapa kali sebulan",
              "Sering",
              "Belum tahu",
            ],
          },
        ],
      },
      {
        title: "Apa tujuan utama Anda?",
        fields: [
          {
            name: "goal",
            label: "Tujuan sistem",
            required: true,
            full: true,
            options: [
              "Penghematan",
              "Backup daya",
              "Off-grid / mandiri",
              "Keberlanjutan",
              "Ekspansi sistem",
            ],
          },
          {
            name: "notes",
            label: "Perangkat atau beban prioritas (opsional)",
            type: "textarea",
            full: true,
          },
        ],
      },
      {
        title: "Kondisi pemasangan",
        fields: [
          {
            name: "roof",
            label: "Jenis atap / area",
            required: true,
            options: [
              "Genteng",
              "Metal",
              "Beton",
              "Lahan terbuka",
              "Belum tahu",
            ],
          },
          {
            name: "area",
            label: "Perkiraan luas (m², opsional)",
            type: "number",
          },
          {
            name: "shade",
            label: "Kondisi bayangan",
            required: true,
            full: true,
            options: [
              "Terbuka",
              "Sebagian terhalang",
              "Banyak bayangan",
              "Belum tahu",
            ],
          },
        ],
      },
      { title: "Bagaimana kami menghubungi Anda?", fields: contact },
    ];
  if (service === "iot")
    return [
      {
        title: "Konteks proyek IoT",
        fields: [
          {
            name: "useCase",
            label: "Use case",
            required: true,
            options: [
              "Smart Home",
              "Smart Farming",
              "Energy Monitoring",
              "Remote Asset",
              "Custom Automation",
              "Lainnya",
            ],
          },
          ...context,
        ],
      },
      {
        title: "Pengukuran & tindakan",
        fields: [
          {
            name: "measure",
            label: "Apa yang ingin diukur?",
            type: "textarea",
            required: true,
            full: true,
          },
          {
            name: "automate",
            label: "Apa yang perlu otomatis?",
            type: "textarea",
            required: true,
            full: true,
          },
          {
            name: "users",
            label: "Siapa yang mengakses sistem?",
            required: true,
            full: true,
          },
        ],
      },
      {
        title: "Lingkungan & integrasi",
        fields: [
          {
            name: "connectivity",
            label: "Konektivitas di lokasi",
            required: true,
            options: ["Wi-Fi / LAN", "Seluler", "Tidak tersedia", "Belum tahu"],
          },
          {
            name: "environment",
            label: "Lingkungan pemasangan",
            required: true,
            options: ["Indoor", "Outdoor", "Campuran", "Kondisi khusus"],
          },
          {
            name: "integration",
            label: "Sistem yang perlu diintegrasikan (atau belum ada)",
            type: "textarea",
            required: true,
            full: true,
          },
          {
            name: "fallback",
            label: "Kebutuhan saat internet / listrik terputus",
            type: "textarea",
            required: true,
            full: true,
          },
        ],
      },
      { title: "Bagaimana kami menghubungi Anda?", fields: contact },
    ];
  return [
    {
      title: "Ceritakan kebutuhan Anda",
      fields: [
        ...context,
        {
          name: "request",
          label:
            service === "partnership"
              ? "Bentuk kerja sama yang ingin dibahas"
              : "Kebutuhan atau pertanyaan Anda",
          type: "textarea",
          required: true,
          full: true,
        },
      ],
    },
    { title: "Bagaimana kami menghubungi Anda?", fields: contact },
  ];
}
export function validateFields(data: Record<string, unknown>, fields: Field[]) {
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const raw = data[f.name];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (f.required && !value) errors[f.name] = `${f.label} wajib diisi.`;
    else if (value.length > 2000) errors[f.name] = "Maksimal 2.000 karakter.";
    else if (value && f.options && !f.options.includes(value))
      errors[f.name] = "Pilih opsi yang tersedia.";
    else if (
      value &&
      f.type === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    )
      errors[f.name] = "Masukkan alamat email yang valid.";
    else if (value && f.type === "tel" && !/^\+?[\d\s()-]{8,20}$/.test(value))
      errors[f.name] = "Gunakan nomor telepon 8–15 digit.";
    else if (
      value &&
      f.type === "number" &&
      (!Number.isFinite(Number(value)) || Number(value) <= 0)
    )
      errors[f.name] = "Masukkan luas lebih dari 0.";
  }
  return errors;
}
