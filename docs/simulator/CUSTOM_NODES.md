# Custom node PLTS dan perangkat rumah tangga

Implementasi berada di `apps/simulator/components/nodes/`:

- `device-art.tsx`: SVG vektor dengan efek kedalaman, dimensi tetap 240 × 180. Visual panel, inverter/SCC, baterai, MCB/fuse, combiner, stopkontak, lampu, kipas, kulkas, AC, pompa, dan TV. Perangkat lain memakai enclosure generik. `deviceKind` stabil meskipun nama perangkat diubah; proyek lama dikenali dari nama.
- `energy-node.tsx`: custom node React Flow modular, caption, status daya, sakelar, dan integrasi Zustand. Inverter menampilkan permintaan total vs kapasitas. Kipas memakai animasi rotasi hanya pada status `powered`. Lampu glow, TV layar menyala, pompa/aliran AC beranimasi. Preferensi reduced-motion dihormati.
- `terminals.tsx`: posisi terminal, label, Handle, dan feedback hover/connected/valid. ID port lama tetap dipertahankan agar koneksi proyek tersimpan tidak putus.
- `canvas-adapter.tsx`: registrasi `nodeTypes = { energy: EnergyNode }` dan penyaluran telemetry pada waktu yang dipilih.

## Koordinat Handle absolut

Parent `.device-stage` memakai `position: relative; aspect-ratio: 4 / 3`. SVG memakai `viewBox="0 0 240 180"`. Terminal didefinisikan dalam satuan viewBox, kemudian dipetakan:

```tsx
const x = 144;
const y = 157;
<div style={{ position: "absolute", left: `${x / 240 * 100}%`, top: `${y / 180 * 100}%`, transform: "translate(-50%, -50%)" }}>
  <Handle id="ac_out" type="source" position={Position.Bottom}
    style={{ position: "absolute", left: "50%", top: "50%", right: "auto", bottom: "auto", transform: "translate(-50%, -50%)" }} />
</div>
```

Anchor dan artwork ikut membesar bersama; zoom React Flow tidak memerlukan perhitungan ulang. Jangan menaruh padding di `.device-stage`, karena akan menggeser terminal terhadap artwork. Port dua arah memiliki titik input dan output terpisah dalam blok yang sama supaya Handle tidak saling menutupi.

**Batas model saat ini:** satu edge mewakili pasangan kabel lengkap L/N atau +/−. Label tersebut bukan dua konduktor independen. Terminal di bawah perangkat adalah blok koneksi skematik, bukan ukuran terminal merek tertentu. Simulasi polaritas terbalik, netral putus, hubungan pendek, kurva trip MCB/fuse, dan wiring SCC ke baterai belum dimodelkan. SCC menggunakan topologi PV → controller → inverter yang sudah ada. Varian MPPT/PWM dan LiFePO4/lead-acid tersedia; algoritme kontrol dan kimia baterai tidak disimulasikan terpisah (parameter energi tetap dapat diedit). Varian inverter off-grid tidak menyediakan port grid dan tidak memakai grid bypass.

## JSON dan Zustand

Lihat `CUSTOM_NODE_EXAMPLE.json` untuk proyek yang dapat diimpor: inverter → MCB → kipas dan lampu, dengan PLN dan baterai sebagai sumber. State persisten berada di `useEditor.project`; data operasi tetap serializable:

```json
{
  "deviceKind": "fan",
  "runningWatts": 45,
  "quantity": 2,
  "switchedOn": true,
  "dutyCycle": 1,
  "standbyWatts": 0,
  "temperatureC": 24,
  "schedule": { "start": "00:00", "end": "00:00", "days": [1,2,3,4,5,6,7] }
}
```

Sakelar langsung mengubah dokumen melalui action yang mendukung undo/redo dan penyimpanan:

```ts
useEditor.getState().updateNode(node.id, {
  ...node.data,
  switchedOn: !node.data.switchedOn,
});
```

Daya nominal dan quantity diedit lewat inspector. Sakelar OFF memutus daya sepenuhnya, termasuk standby. Di luar jadwal, sakelar ON hanya meminta standby dan visual perangkat tetap idle. Jadwal berlaku pada tanggal simulasi dan interval 15 menit.

Telemetry diturunkan dari mesin simulasi, tidak disimpan ulang ke JSON:

```ts
const step = simulate(project).steps[timeIndex];
const { requestedW, suppliedW, capacityW, overloaded, loadIds } = step.inverters[inverterId];
const { status, suppliedW: loadWatts } = step.devices[loadId];
```

`requestedW = Σ(quantity × runningWatts × dutyCycle)` untuk beban aktif yang terhubung; di luar jadwal digunakan standby. Penelusuran graph melewati bus, stopkontak, kabel, dan proteksi yang tertutup. Node terputus tidak masuk total inverter; jalur ganda dalam satu inverter tidak menggandakan beban. Topologi lebih dari satu inverter tetap memakai warning ambiguitas mesin lama.

`suppliedW` adalah estimasi daya rata-rata interval yang benar-benar tersedia menurut model energi. Kekurangan daya dibagi proporsional ke beban. Ini bukan simulasi tegangan atau motor real-time. Status `powered` mensyaratkan permintaan terpenuhi; kekurangan daya menampilkan `unpowered` atau `overload`. Grid bypass dapat memenuhi beban meskipun kapasitas inverter terlampaui: inverter tetap menunjukkan overload, perangkat tetap powered. Label kompresor kulkas menyatakan rata-rata, bukan siklus termostat aktual; setpoint AC bersifat tampilan dan tidak mengubah konsumsi otomatis.

Verifikasi: `npm run typecheck`, `npm test`, `npm run lint`, dan `npx playwright test tests/simulator`.

## Kabel visual

`components/edges/cable-edge.tsx` mendaftarkan custom edge `cable`: dua jalur isolasi berwarna, highlight, bayangan, ujung konektor, dan area klik 24 px. Merah/hitam menandai pasangan DC; kuning/biru menandai pasangan AC dalam legenda aplikasi. Palet ini merupakan konvensi visual simulator.

Ikon petir bergerak sepanjang kurva SVG saat playback berjalan dan dihapus saat Pause. Animasi pada edge yang langsung menyentuh sakelar terbuka atau beban dengan suppliedW nol dinonaktifkan. Reduced motion menyembunyikan animasi. Petir adalah ilustrasi playback dari source ke target, bukan pengukuran arus per kabel atau arah charging/discharging baterai; model belum menyediakan telemetry daya per edge. Bentuk kabel tetap satu koneksi pasangan pada JSON sehingga proyek lama tetap kompatibel.
