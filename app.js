const $ = s => document.querySelector(s);
const st = { photos: [], pi: 0, size: null, model: null, v: 0, o: "v", mat: false, real: false, filter: null, hist: [], hi: -1 };
const REAL_MIN = 0.4; // mode "Ukuran asli": skala minimal yang dianggap wajar (40% dari ukuran asli)
const setStatus = t => ($("#status").textContent = t);

function show(id) {
  document.querySelectorAll(".scr").forEach(e => (e.hidden = e.id !== id));
  if (id === "preview") render();
}

// Ukuran foto dan tebal frame (dalam inci) untuk satu kombinasi model/varian/ukuran/orientasi.
// Tebal frame mengikuti proporsi gambar aslinya terhadap bukaan, jadi sama di semua ukuran.
function geom(m, v, size, o) {
  let [w, h] = SIZES[size];
  if (o === "h") [w, h] = [h, w];
  const img = m.variants[v][o], ins = img.ins;
  const [iw, ih] = img.size, winW = iw - ins[1] - ins[3], winH = ih - ins[0] - ins[2];
  const t = m.thick || 1;
  const bin = [ins[0] / winH * h, ins[1] / winW * w, ins[2] / winH * h, ins[3] / winW * w].map(x => x * t);
  return { w, h, img, ins, bin, tw: w + bin[1] + bin[3], th: h + bin[0] + bin[2] };
}

// Frame gambar asli: foto di bawah, frame (9-slice) di atasnya. Ukuran foto = ukuran cetak.
// mat = true: bukaan frame diisi matting putih. ppi = piksel per inci (ukuran asli); kosong = pas di kotak W x H.
function frameHTML(m, v, size, o, mat, W, H, url, ppi) {
  const { w, h, img, ins, bin, tw, th } = geom(m, v, size, o);
  const s = ppi || Math.min(Math.max(W, 10) / tw, Math.max(H, 10) / th);
  const bw = bin.map(x => x * s);
  const fw = w * s + bw[1] + bw[3], fh = h * s + bw[0] + bw[2];
  const ov = Math.max(2, Math.min(...bw) * 0.03); // foto/matting masuk sedikit ke bawah frame, tanpa celah
  const px = a => a.map(x => x + "px").join(" ");
  const bg = url ? `url(${url})` : "linear-gradient(135deg,#cfd6d2,#aeb9b4)";
  const mp = mat ? MAT_RATIO * Math.min(w, h) * s : 0;
  const under = mat ? `<div class="mt" style="inset:${px(bw.map(x => x - ov))}"></div>` : "";
  const pin = mat ? bw.map(x => x + mp) : bw.map(x => x - ov);
  return `<div class="fr" style="width:${fw}px;height:${fh}px">${under}<div class="ph${mat ? " in" : ""}" style="inset:${px(pin)};background-image:${bg}"></div><div class="bd" style="border-width:${px(bw)};border-image:url(${img.src}) ${ins.join(" ")} stretch"></div></div>`;
}

function showSizes() {
  $("#sizes-g").innerHTML = Object.entries(RATIOS).map(([r, g]) => {
    const cards = Object.entries(g.sizes).map(([k, [w, h]]) => {
      const n = MODELS.filter(m => m.sizes.includes(k)).length;
      return `<button class="card" data-z="${k}" ${n ? "" : "disabled"}><b>${k}</b><small>${w} × ${h} inci, ${n ? n + " model" : "belum ada frame"}</small></button>`;
    }).join("");
    return `<div class="rg"><h3>Rasio ${r}</h3><div class="grid">${cards}</div></div>`;
  }).join("");
  show("sizes");
}

function showModels(filter) {
  st.filter = filter;
  $("#models-t").textContent = filter ? `Frame ukuran ${filter}` : "Pilih model frame";
  const url = st.photos[st.pi]?.url;
  // Kotak gambar frame di kartu: lebih besar di layar vertikal
  const [cw, ch] = matchMedia("(orientation: portrait)").matches ? [innerWidth * 0.3, innerWidth * 0.3] : [190, 160];
  $("#models-g").innerHTML = MODELS.filter(m => !filter || m.sizes.includes(filter)).map(m => {
    const sz = filter || m.sizes[Math.floor(m.sizes.length / 2)];
    return `<button class="card" data-m="${m.id}"><div class="pv">${frameHTML(m, 0, sz, st.o, false, cw, ch, url)}</div><b>${m.name}</b><small>${m.variants.length} varian · tersedia: ${m.sizes.join(", ")}</small></button>`;
  }).join("");
  show("models");
}

// Setiap perubahan masuk riwayat, sehingga bisa diurungkan
function set(ch) {
  Object.assign(st, ch);
  st.hist = st.hist.slice(0, st.hi + 1);
  st.hist.push({ size: st.size, model: st.model, v: st.v, o: st.o, mat: st.mat });
  st.hi++;
  render();
}
function go(i) {
  if (i < 0 || i >= st.hist.length) return;
  st.hi = i;
  Object.assign(st, st.hist[i]);
  render();
}

const chips = (list, cur, attr) => list.map(([k, n]) => `<button class="chip ${k === cur ? "on" : ""}" data-${attr}="${k}">${n}</button>`).join("");
const cm = x => Math.round(x * 2.54 * 10) / 10;

function render() {
  if ($("#preview").hidden || !st.model) return;
  const m = st.model, p = st.photos[st.pi], box = $("#stage");
  $("#mname").textContent = m.name;
  $("#sc").innerHTML = chips(m.sizes.map(k => [k, k]), st.size, "s");
  $("#oc").innerHTML = chips([["v", "Vertikal"], ["h", "Horizontal"]], st.o, "o");
  $("#tc").innerHTML = chips([["0", "Full foto"], ["1", "Matting putih"]], st.mat ? "1" : "0", "mat");
  $("#rc").innerHTML = chips([["0", "Pas layar"], ["1", "Ukuran asli"]], st.real ? "1" : "0", "real");
  $("#vg").hidden = m.variants.length < 2;
  $("#vc").innerHTML = m.variants.map((x, i) => `<button class="sw ${i === st.v ? "on" : ""}" data-v="${i}" style="background:${x.c}" title="${x.n}" aria-label="${x.n}"></button>`).join("");
  $("#ht").innerHTML = st.hist.map((h, i) => `<button class="hth ${i === st.hi ? "on" : ""}" data-h="${i}">${frameHTML(h.model, h.v, h.size, h.o, h.mat, 44, 44, p?.url)}</button>`).join("");
  $("#undo").disabled = st.hi <= 0;
  $("#redo").disabled = st.hi >= st.hist.length - 1;

  // Gambar frame TERAKHIR, setelah tinggi panel kontrol final, agar ukurannya pas di area preview
  const Wb = box.clientWidth - 60, Hb = box.clientHeight - 60 - (st.real ? 30 : 0);
  let ppi, cap = "";
  if (st.real) {
    // Ukuran asli: piksel per inci dihitung dari diagonal layar kiosk (SCREEN_INCH di frames.js).
    // Ukuran yang masih bisa tampil di skala wajar (minimal REAL_MIN dari ukuran asli) memakai skala yang SAMA,
    // jadi 4R, 8RP, dst. tampak berbeda sesuai perbandingan aslinya. Ukuran yang terlalu besar untuk layar
    // diperkecil sendiri sampai muat dan diberi catatan.
    const real = Math.hypot(screen.width, screen.height) / SCREEN_INCH;
    const fit = k => { const g = geom(m, st.v, k, st.o); return Math.min(Wb / g.tw, Hb / g.th); };
    const group = m.sizes.filter(k => fit(k) >= real * REAL_MIN);
    const inGroup = group.includes(st.size);
    ppi = inGroup ? Math.min(real, ...group.map(fit)) : Math.min(real, fit(st.size));
    const g = geom(m, st.v, st.size, st.o);
    cap = `Foto ${st.size}: ${g.w} × ${g.h} inci (${cm(g.w)} × ${cm(g.h)} cm) · ` +
      (ppi >= real * 0.995 ? "ukuran asli (1:1)" : `skala ${Math.round(ppi / real * 100)}% dari ukuran asli`) +
      (inGroup ? "" : " (terlalu besar untuk layar)");
  }
  box.innerHTML = frameHTML(m, st.v, st.size, st.o, st.mat, Wb, Hb, p?.url, ppi) +
    (cap ? `<p class="cap">${cap}</p>` : "") +
    (p ? "" : '<p class="hint">Belum ada foto. Scan QR di kanan untuk mengirim foto dari HP.</p>');
}

function strip() {
  $("#strip").innerHTML = st.photos.map((p, i) => `<button class="${i === st.pi ? "on" : ""}" data-p="${i}" style="background-image:url(${p.url})" aria-label="Foto ${i + 1}"></button>`).join("");
}

// Orientasi mengikuti foto yang dipilih; konsumen tetap bisa mengubahnya sendiri
function autoOrient() {
  const p = st.photos[st.pi];
  if (!p) return;
  const o = p.w > p.h ? "h" : "v";
  if (st.model && o !== st.o) set({ o }); else st.o = o;
}

// Dipanggil oleh transport (PeerJS / relay) setiap ada foto masuk dari HP
function addPhotoBlob(blob) {
  const url = URL.createObjectURL(blob);
  return new Promise(done => {
    const im = new Image();
    im.onload = () => {
      st.photos.push({ url, w: im.width, h: im.height });
      st.pi = st.photos.length - 1;
      setStatus(`${st.photos.length} foto diterima.`);
      autoOrient(); strip(); render();
      done();
    };
    im.onerror = done;
    im.src = url;
  });
}

function pickModel(id) {
  const m = MODELS.find(x => x.id === id);
  const size = st.size && m.sizes.includes(st.size) ? st.size : st.filter && m.sizes.includes(st.filter) ? st.filter : m.sizes[0];
  if (st.hi < 0) { Object.assign(st, { model: m, size, v: 0 }); st.hist = [{ size, model: m, v: 0, o: st.o, mat: st.mat }]; st.hi = 0; show("preview"); }
  else { show("preview"); set({ model: m, size, v: 0 }); }
}

document.addEventListener("click", e => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.gm !== undefined) showModels(st.filter); // ganti frame: foto tetap ada
  else if (d.back) show(d.back);
  else if (d.z) showModels(d.z);
  else if (d.m) pickModel(d.m);
  else if (d.s) set({ size: d.s });
  else if (d.o) set({ o: d.o });
  else if (d.mat) set({ mat: d.mat === "1" });
  else if (d.real) { st.real = d.real === "1"; render(); }
  else if (d.v) set({ v: +d.v });
  else if (d.h) go(+d.h);
  else if (d.p) { st.pi = +d.p; strip(); autoOrient(); render(); }
});
$("#go-size").onclick = showSizes;
$("#go-model").onclick = () => showModels(null);
$("#undo").onclick = () => go(st.hi - 1);
$("#redo").onclick = () => go(st.hi + 1);
$("#done").onclick = () => location.reload(); // hapus semua foto & mulai sesi baru

// Reset otomatis jika layar tidak disentuh 3 menit
let idle;
const bump = () => { clearTimeout(idle); idle = setTimeout(() => { if (st.photos.length || st.model) location.reload(); }, 180000); };
["pointerdown", "keydown"].forEach(ev => addEventListener(ev, bump));
bump();
addEventListener("resize", render);

startTransport(); // dari transport-peerjs.js (atau transport-relay.js)
