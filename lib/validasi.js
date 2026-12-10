import { UUID_RE } from "@/lib/format";

export const BADGES = ["", "Baru", "Terlaris", "Hemat Grosir"];

const teks = (v, max) => String(v ?? "").trim().slice(0, max);
const angka = (v) => (String(v ?? "").trim() === "" ? null : Number(String(v).replace(/[^\d-]/g, "")));

// US-34 + K-05: validasi form produk di server, error per field, nilai dikembalikan agar tidak hilang
export function validasiProduk(fd) {
  const values = {
    nama: teks(fd.get("nama"), 120),
    kategori_id: teks(fd.get("kategori_id"), 40),
    harga: teks(fd.get("harga"), 12),
    harga_normal: teks(fd.get("harga_normal"), 12),
    deskripsi: teks(fd.get("deskripsi"), 2000),
    foto_url: teks(fd.get("foto_url"), 500),
    supplier: teks(fd.get("supplier"), 100),
    slot_total: teks(fd.get("slot_total") || "0", 6),
    sisa_slot: teks(fd.get("sisa_slot") || "0", 6),
    dp_persen: teks(fd.get("dp_persen") || "30", 3),
    badge: teks(fd.get("badge"), 20),
    batas_po: teks(fd.get("batas_po"), 40),
    aktif: fd.get("aktif") === "on",
  };
  const errors = {};
  if (!values.nama) errors.nama = "Nama produk wajib diisi.";
  if (values.kategori_id && !UUID_RE.test(values.kategori_id)) errors.kategori_id = "Kategori tidak valid.";
  const harga = angka(values.harga);
  if (!Number.isInteger(harga) || harga <= 0) errors.harga = "Harga harus angka lebih dari 0.";
  const hn = angka(values.harga_normal);
  if (hn !== null && (!Number.isInteger(hn) || hn <= 0)) errors.harga_normal = "Harga normal harus angka lebih dari 0.";
  if (values.foto_url && !/^https?:\/\//i.test(values.foto_url)) errors.foto_url = "URL foto harus diawali http:// atau https://";
  const total = angka(values.slot_total), sisa = angka(values.sisa_slot), dp = angka(values.dp_persen);
  if (!Number.isInteger(total) || total < 0) errors.slot_total = "Total slot tidak boleh negatif.";
  if (!Number.isInteger(sisa) || sisa < 0) errors.sisa_slot = "Sisa slot tidak boleh negatif.";
  else if (Number.isInteger(total) && sisa > total) errors.sisa_slot = "Sisa slot tidak boleh melebihi total slot.";
  if (!Number.isInteger(dp) || dp < 10 || dp > 100) errors.dp_persen = "DP harus 10–100%.";
  if (!BADGES.includes(values.badge)) errors.badge = "Badge tidak valid.";
  let batasPoIso = null;
  if (values.batas_po) {
    const sumber = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.batas_po)
      ? `${values.batas_po}:00+07:00`
      : values.batas_po;
    const dt = new Date(sumber);
    if (Number.isNaN(dt.getTime())) {
      errors.batas_po = "Format tanggal dan waktu batas PO tidak valid.";
    } else {
      batasPoIso = dt.toISOString();
    }
  }
  const ok = Object.keys(errors).length === 0;
  return {
    ok, errors, values,
    data: ok ? {
      nama: values.nama, kategori_id: values.kategori_id || null, harga, harga_normal: hn, deskripsi: values.deskripsi,
      foto_url: values.foto_url || null, supplier: values.supplier, slot_total: total, sisa_slot: sisa, dp_persen: dp,
      badge: values.badge || null, batas_po: batasPoIso, aktif: values.aktif,
    } : null,
  };
}

export function buatGoogleMapsUrlDariAlamat(alamat) {
  const q = teks(alamat, 300);
  if (!q) return "";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

// Validasi tautan tag lokasi Google Maps yang resmi atau koordinat lat,lng (tanpa API)
export function validasiGoogleMapsUrl(raw) {
  const s = teks(raw, 500);
  if (!s) return { ok: false, error: "Tag lokasi Google Maps wajib diisi." };

  const ko = s.match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (ko) {
    const lat = Number(ko[1]);
    const lng = Number(ko[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { ok: true, url: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` };
    }
    return { ok: false, error: "Koordinat tidak valid (contoh: -7.9467, 112.6153)." };
  }

  let u;
  try {
    u = new URL(s);
  } catch {
    return { ok: false, error: "Tautan Google Maps tidak valid. Salin URL dari Google Maps atau masukkan koordinat (lat, lng)." };
  }
  if (u.protocol !== "https:") {
    return { ok: false, error: "Tautan Google Maps harus diawali https://." };
  }
  const host = u.hostname.toLowerCase();
  const path = u.pathname;
  const hostMapsShort = host === "maps.app.goo.gl" && path.length > 1;
  const hostGooGl = host === "goo.gl" && path.startsWith("/maps/") && path.length > 6;
  const hostMapsGoogle = (host === "maps.google.com" || host === "maps.google.co.id") && (path === "/" || path.startsWith("/maps"));
  const hostGoogleMaps = (host === "www.google.com" || host === "google.com" || host === "www.google.co.id" || host === "google.co.id") && path.startsWith("/maps");

  if (!hostMapsShort && !hostGooGl && !hostMapsGoogle && !hostGoogleMaps) {
    return {
      ok: false,
      error: "Tautan harus berasal dari Google Maps (mis. https://maps.app.goo.gl/... atau koordinat -7.9467, 112.6153).",
    };
  }
  return { ok: true, url: u.toString() };
}

export function validasiAlamatUmkm(alamatRaw, mapsRaw) {
  const alamat = teks(alamatRaw, 300);
  const mapsInput = teks(mapsRaw, 500);
  const errors = {};
  if (alamat.length < 10) {
    errors.alamat = "Alamat lengkap minimal 10 karakter (sertakan jalan, kelurahan/kecamatan, dan kota).";
  }

  let maps_url = "";
  if (mapsInput) {
    const cekMaps = validasiGoogleMapsUrl(mapsInput);
    if (!cekMaps.ok) errors.maps_url = cekMaps.error;
    else maps_url = cekMaps.url;
  } else if (alamat.length >= 10) {
    maps_url = buatGoogleMapsUrlDariAlamat(alamat);
  }

  const ok = Object.keys(errors).length === 0;
  return {
    ok,
    errors,
    values: { alamat, maps_url: ok ? maps_url : mapsInput },
  };
}
