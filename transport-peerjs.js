// Cara kirim foto: PeerJS (WebRTC langsung HP -> PC), memakai server sinyal PeerJS gratis.
// Dipanggil oleh app.js. Memakai setStatus() dan addPhotoBlob() dari app.js.
let peer, retryT;
function startTransport() {
  clearTimeout(retryT);
  try { peer && peer.destroy(); } catch (e) {}
  $("#qr").innerHTML = "";
  if (typeof Peer === "undefined" || typeof QRCode === "undefined") {
    setStatus("Pustaka QR/PeerJS gagal dimuat. Periksa internet, lalu muat ulang halaman.");
    return;
  }
  const id = "frm" + Math.random().toString(36).slice(2, 8);
  const me = (peer = new Peer(id));
  let opened = false;
  setStatus("Menyiapkan QR…");
  retryT = setTimeout(() => { if (!opened && me === peer) { setStatus("Server lambat, mencoba lagi…"); startTransport(); } }, 10000);
  me.on("open", () => {
    opened = true; clearTimeout(retryT);
    new QRCode($("#qr"), { text: new URL("phone.html?id=" + id, location.href).href, width: 220, height: 220 });
    setStatus(st.photos.length ? `${st.photos.length} foto diterima.` : "Scan dengan kamera HP, lalu pilih foto.");
  });
  me.on("disconnected", () => { if (opened && !me.destroyed) me.reconnect(); });
  me.on("error", err => {
    if (opened || me !== peer) return;
    clearTimeout(retryT);
    setStatus(`Koneksi gagal (${err.type}). Mencoba lagi…`);
    retryT = setTimeout(startTransport, 3000);
  });
  me.on("connection", c => {
    setStatus("HP terhubung. Pilih foto di HP.");
    c.on("data", d => addPhotoBlob(new Blob([d.buf], { type: "image/jpeg" })));
  });
}
