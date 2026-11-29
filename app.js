const $ = s => document.querySelector(s);
const st = { photos: [], pi: 0, size: null, model: null, v: 0, filter: null, hist: [], hi: -1 };

function show(id) {
  document.querySelectorAll(".scr").forEach(e => (e.hidden = e.id !== id));
  if (id === "preview") render();
}

// Gambar frame dalam kotak W x H; orientasi mengikuti foto (portrait/landscape)
function frameHTML(m, v, size, W, H, url) {
  let [w, h] = SIZES[size];
  const p = st.photos[st.pi];
  if (p && p.w > p.h) [w, h] = [h, w];
  const s = Math.min(W / w, H / h), fw = w * s, fh = h * s, u = Math.min(fw, fh);
  const bg = url ? `url(${url})` : "linear-gradient(135deg,#cfd6d2,#aeb9b4)";
  return `<div class="fr" style="width:${fw}px;height:${fh}px;padding:${m.border * u}px;background:${m.variants[v][1]}"><div class="mat" style="padding:${m.mat * u}px"><div class="ph" style="background-image:${bg}"></div></div></div>`;
}

function showSizes() {
  $("#sizes-g").innerHTML = Object.keys(SIZES).map(k => {
    const n = MODELS.filter(m => m.sizes.includes(k)).length;
    return `<button class="card" data-z="${k}"><b>${k}</b><small>${SIZES[k][0]} × ${SIZES[k][1]} inci, ${n} model</small></button>`;
  }).join("");
  show("sizes");
}

function showModels(filter) {
  st.filter = filter;
  $("#models-t").textContent = filter ? `Frame ukuran ${filter}` : "Pilih model frame";
  const url = st.photos[st.pi]?.url;
  $("#models-g").innerHTML = MODELS.filter(m => !filter || m.sizes.includes(filter)).map(m => {
    const sz = filter || m.sizes[Math.floor(m.sizes.length / 2)];
    return `<button class="card" data-m="${m.id}"><div class="pv">${frameHTML(m, 0, sz, 190, 150, url)}</div><b>${m.name}</b><small>${m.variants.length} varian, ukuran ${m.sizes.join(", ")}</small></button>`;
  }).join("");
  show("models");
}

// Setiap perubahan masuk riwayat, sehingga bisa diurungkan
function set(ch) {
  Object.assign(st, ch);
  st.hist = st.hist.slice(0, st.hi + 1);
  st.hist.push({ size: st.size, model: st.model, v: st.v });
  st.hi++;
  render();
}
function go(i) {
  if (i < 0 || i >= st.hist.length) return;
  st.hi = i;
  Object.assign(st, st.hist[i]);
  render();
}

function render() {
  if ($("#preview").hidden || !st.model) return;
  const m = st.model, p = st.photos[st.pi], box = $("#stage");
  box.innerHTML = frameHTML(m, st.v, st.size, box.clientWidth - 60, box.clientHeight - 60, p?.url) +
    (p ? "" : '<p class="hint">Belum ada foto. Scan QR di kanan untuk mengirim foto dari HP.</p>');
  $("#mc").innerHTML = MODELS.map(x => `<button class="chip ${x === m ? "on" : ""}" data-m="${x.id}">${x.name}</button>`).join("");
  $("#sc").innerHTML = m.sizes.map(k => `<button class="chip ${k === st.size ? "on" : ""}" data-s="${k}">${k}</button>`).join("");
  $("#vc").innerHTML = m.variants.map((x, i) => `<button class="sw ${i === st.v ? "on" : ""}" data-v="${i}" style="background:${x[1]}" title="${x[0]}" aria-label="${x[0]}"></button>`).join("");
  $("#ht").innerHTML = st.hist.map((h, i) => `<button class="hth ${i === st.hi ? "on" : ""}" data-h="${i}">${frameHTML(h.model, h.v, h.size, 44, 44, p?.url)}</button>`).join("");
  $("#undo").disabled = st.hi <= 0;
  $("#redo").disabled = st.hi >= st.hist.length - 1;
}

function strip() {
  $("#strip").innerHTML = st.photos.map((p, i) => `<button class="${i === st.pi ? "on" : ""}" data-p="${i}" style="background-image:url(${p.url})" aria-label="Foto ${i + 1}"></button>`).join("");
}

function pickModel(id) {
  const m = MODELS.find(x => x.id === id);
  const size = st.size && m.sizes.includes(st.size) ? st.size : st.filter && m.sizes.includes(st.filter) ? st.filter : m.sizes[0];
  const first = st.hi < 0;
  if (first) { st.model = m; st.size = size; st.v = 0; st.hist = [{ size, model: m, v: 0 }]; st.hi = 0; show("preview"); }
  else { show("preview"); set({ model: m, size, v: 0 }); }
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-back],[data-z],[data-m],[data-s],[data-v],[data-h],[data-p],button");
  if (!t) return;
  if (t.dataset.back) show(t.dataset.back);
  else if (t.dataset.z) showModels(t.dataset.z);
  else if (t.dataset.m) pickModel(t.dataset.m);
  else if (t.dataset.s) set({ size: t.dataset.s });
  else if (t.dataset.v) set({ v: +t.dataset.v });
  else if (t.dataset.h) go(+t.dataset.h);
  else if (t.dataset.p) { st.pi = +t.dataset.p; strip(); render(); }
});
$("#go-size").onclick = showSizes;
$("#go-model").onclick = () => showModels(null);
$("#undo").onclick = () => go(st.hi - 1);
$("#redo").onclick = () => go(st.hi + 1);
$("#done").onclick = () => location.reload(); // hapus semua foto & mulai sesi baru

// Terima foto dari HP (PeerJS, langsung HP ke PC)
const id = "frm" + Math.random().toString(36).slice(2, 8);
const peer = new Peer(id);
peer.on("open", () => new QRCode($("#qr"), { text: new URL("phone.html?id=" + id, location.href).href, width: 220, height: 220 }));
peer.on("connection", c => {
  $("#status").textContent = "HP terhubung. Pilih foto di HP.";
  c.on("data", d => {
    const url = URL.createObjectURL(new Blob([d.buf], { type: "image/jpeg" }));
    const im = new Image();
    im.onload = () => {
      st.photos.push({ url, w: im.width, h: im.height });
      st.pi = st.photos.length - 1;
      $("#status").textContent = `${st.photos.length} foto diterima.`;
      strip(); render();
    };
    im.src = url;
  });
});

// Reset otomatis jika layar tidak disentuh 3 menit
let idle;
const bump = () => { clearTimeout(idle); idle = setTimeout(() => { if (st.photos.length || st.model) location.reload(); }, 180000); };
["pointerdown", "keydown"].forEach(ev => addEventListener(ev, bump));
bump();
addEventListener("resize", render);
