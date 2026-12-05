// US-40: kirim non-blocking (sendBeacon/keepalive) supaya WhatsApp tetap terbuka walau pencatatan gagal
export function catatKlik(produkId, topik = "produk") {
  try {
    const body = JSON.stringify({ produk_id: produkId || null, topik });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/klik", new Blob([body], { type: "application/json" }));
    else fetch("/api/klik", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch { /* abaikan */ }
}
