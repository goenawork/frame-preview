// Data contoh: ganti sesuai stok toko. Ukuran dalam inci [lebar, tinggi].
// border & mat = proporsi terhadap sisi pendek frame. variants = [nama, warna].
const SIZES = { "4R": [4, 6], "5R": [5, 7], "8R": [8, 10], "10R": [10, 12], "12R": [12, 18] };

const MODELS = [
  { id: "kayu", name: "Kayu Klasik", border: 0.07, mat: 0,
    sizes: ["4R", "5R", "8R", "10R"],
    variants: [["Walnut", "#5b3a24"], ["Oak", "#c49a6c"], ["Hitam", "#1c1c1c"]] },
  { id: "slim", name: "Slim Minimalis", border: 0.025, mat: 0,
    sizes: ["4R", "5R", "8R", "10R", "12R"],
    variants: [["Hitam", "#161616"], ["Putih", "#f4f4f2"], ["Emas", "#b9975b"]] },
  { id: "mat", name: "Passepartout", border: 0.035, mat: 0.12,
    sizes: ["5R", "8R", "10R", "12R"],
    variants: [["Hitam", "#161616"], ["Kayu", "#a67c52"], ["Putih", "#f4f4f2"]] },
  { id: "emas", name: "Emas Ukir", border: 0.09, mat: 0.02,
    sizes: ["8R", "10R", "12R"],
    variants: [["Emas tua", "#9c7a3c"], ["Emas muda", "#d4b36a"]] }
];
