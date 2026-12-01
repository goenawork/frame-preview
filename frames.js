// Ukuran dikelompokkan per rasio. [lebar, tinggi] dalam inci (orientasi vertikal).
const RATIOS = {
  "4:6": { sizes: { "4R": [4, 6], "8RP": [8, 12], "12RP": [12, 18], "16RP": [16, 24], "20RP": [20, 30], "24RP": [24, 36] } },
  "4:5": { sizes: { "5R": [5, 7], "6R": [6, 8], "8R": [8, 10], "10R": [10, 12], "12R": [12, 15], "16R": [16, 20], "20R": [20, 24], "24R": [24, 30] } }
};

// Lebar matting putih = proporsi dari sisi pendek frame (hanya untuk opsi "Matting putih").
const MAT_RATIO = 0.12;

// Diagonal layar PC kiosk dalam inci (misalnya 24, 27, 32). Dipakai untuk opsi "Ukuran asli",
// supaya ukuran di layar mendekati ukuran cetak sebenarnya. Sesuaikan dengan layar tokomu.
const SCREEN_INCH = 24;

// sizes = ukuran yang tersedia untuk frame ini, atur sesuai stok. Contoh:
//   sizes: ["4R", "8RP", "12RP", "24RP"]   // frame hanya tersedia di 4 ukuran itu
// Semua ukuran harus dari rasio yang sama dengan gambar frame (4:6 atau 4:5).
// thick = pengali tebal frame. 1 = persis proporsi gambar aslinya, di semua ukuran.
// variants: n = nama, c = warna kotak pilihan, v / h = gambar versi vertikal / horizontal,
// size = ukuran gambar [lebar, tinggi] piksel, ins = tebal frame [atas, kanan, bawah, kiri] piksel.
const MODELS = [
  {
    id: "ks4", name: "KS4 Emas Ukir", thick: 1,
    sizes: ["4R", "8RP", "12RP", "16RP", "20RP", "24RP"],
    variants: [{
      n: "Emas", c: "#c9a45c",
      v: { src: "frames/ks4-v.webp", size: [766, 1055], ins: [106, 100, 108, 113] },
      h: { src: "frames/ks4-h.webp", size: [1055, 766], ins: [100, 108, 113, 106] }
    }]
  },
  {
    id: "kj39", name: "KJ39 Emas Klasik", thick: 1,
    sizes: ["4R", "8RP", "12RP", "16RP", "20RP", "24RP"],
    variants: [{
      n: "Emas", c: "#c9a45c",
      v: { src: "frames/kj39-v.webp", size: [1155, 1600], ins: [152, 154, 155, 156] },
      h: { src: "frames/kj39-h.webp", size: [1600, 1155], ins: [156, 152, 154, 155] }
    }]
  },
  {
    id: "slim45", name: "Slim Minimalis", thick: 1,
    sizes: ["5R", "6R", "8R", "10R", "12R", "16R", "20R", "24R"],
    variants: [
      {
        n: "Hitam", c: "#161618",
        v: { src: "frames/slim-hitam-v.webp", size: [1384, 1704], ins: [52, 52, 52, 52] },
        h: { src: "frames/slim-hitam-h.webp", size: [1704, 1384], ins: [52, 52, 52, 52] }
      },
      {
        n: "Putih", c: "#f3f3f0",
        v: { src: "frames/slim-putih-v.webp", size: [1384, 1704], ins: [52, 52, 52, 52] },
        h: { src: "frames/slim-putih-h.webp", size: [1704, 1384], ins: [52, 52, 52, 52] }
      }
    ]
  },
  {
    id: "box45", name: "Box Minimalis", thick: 1,
    sizes: ["5R", "6R", "8R", "10R", "12R", "16R", "20R", "24R"],
    variants: [
      {
        n: "Hitam", c: "#161618",
        v: { src: "frames/box-hitam-v.webp", size: [1496, 1816], ins: [108, 108, 108, 108] },
        h: { src: "frames/box-hitam-h.webp", size: [1816, 1496], ins: [108, 108, 108, 108] }
      },
      {
        n: "Putih", c: "#f3f3f0",
        v: { src: "frames/box-putih-v.webp", size: [1496, 1816], ins: [108, 108, 108, 108] },
        h: { src: "frames/box-putih-h.webp", size: [1816, 1496], ins: [108, 108, 108, 108] }
      }
    ]
  }
];

// Diturunkan otomatis, tidak perlu diedit
const SIZES = {}, RATIO_OF = {};
for (const [r, g] of Object.entries(RATIOS)) for (const [k, v] of Object.entries(g.sizes)) { SIZES[k] = v; RATIO_OF[k] = r; }
MODELS.forEach(m => {
  m.sizes = m.sizes.filter(k => { if (SIZES[k]) return true; console.warn(`Ukuran "${k}" di frame ${m.id} tidak dikenal`); return false; });
  m.ratios = [...new Set(m.sizes.map(k => RATIO_OF[k]))];
  if (m.ratios.length > 1) console.warn(`Frame ${m.id} dipakai di lebih dari satu rasio (${m.ratios}); gambar frame hanya pas untuk satu rasio.`);
});
