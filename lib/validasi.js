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
  const ok = Object.keys(errors).length === 0;
  return {
    ok, errors, values,
    data: ok ? {
      nama: values.nama, kategori_id: values.kategori_id || null, harga, harga_normal: hn, deskripsi: values.deskripsi,
      foto_url: values.foto_url || null, supplier: values.supplier, slot_total: total, sisa_slot: sisa, dp_persen: dp,
      badge: values.badge || null, aktif: values.aktif,
    } : null,
  };
}
