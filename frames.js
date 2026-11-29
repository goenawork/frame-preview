// Data frame. Ukuran dalam inci [lebar, tinggi] untuk foto (orientasi vertikal).
const SIZES = { "4R": [4, 6], "5R": [5, 7], "8R": [8, 10], "10R": [10, 12], "12R": [12, 18] };

// mold = lebar kayu frame dalam inci (sisi yang terlihat), sesuaikan dengan frame aslinya.
// variants: n = nama, c = warna kotak pilihan, v / h = gambar PNG/WebP versi vertikal / horizontal.
// ins = tebal frame di gambar [atas, kanan, bawah, kiri] dalam piksel (sudah dihitung otomatis).
const MODELS = [
  {
    id: "ks4", name: "KS4 Emas Ukir", mold: 1.6,
    sizes: ["4R", "5R", "8R", "10R", "12R"],
    variants: [{
      n: "Emas", c: "#c9a45c",
      v: { src: "frames/ks4-v.webp", ins: [106, 100, 108, 113] },
      h: { src: "frames/ks4-h.webp", ins: [100, 108, 113, 106] }
    }]
  },
  {
    id: "kj39", name: "KJ39 Emas Klasik", mold: 1.5,
    sizes: ["4R", "5R", "8R", "10R", "12R"],
    variants: [{
      n: "Emas", c: "#c9a45c",
      v: { src: "frames/kj39-v.webp", ins: [152, 154, 155, 156] },
      h: { src: "frames/kj39-h.webp", ins: [156, 152, 154, 155] }
    }]
  }
];
