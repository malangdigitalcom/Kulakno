// Aturan DP/COD & konstanta alur PO (US-52, US-53)
export const METODE = [
  { id: "va_bca", label: "Transfer Virtual Account BCA (simulasi)", prefix: "88060" },
  { id: "va_mandiri", label: "Transfer Virtual Account Mandiri (simulasi)", prefix: "89508" },
  { id: "qris", label: "QRIS / e-wallet (simulasi)", prefix: "99012" },
];
export const STATUS_LABEL = { menunggu: "Menunggu pembayaran DP", sukses: "DP sukses", gagal: "DP gagal", batal: "Dibatalkan" };
export const STATUS_KIRIM = ["menunggu", "dipesan", "dikirim", "diterima"];
export const STATUS_KIRIM_ADMIN = ["menunggu", "dipesan", "dikirim"];
export const STATUS_KIRIM_LABEL = {
  menunggu: "Menunggu proses PO",
  dipesan: "Barang Dipesan",
  dikirim: "Dikirim",
  diterima: "Selesai",
};
export const METODE_LUNAS = [
  { id: "cod_tunai", label: "Tunai COD ke Kurir / Koordinator (simulasi)", prefix: "COD" },
  { id: "va_bca_lunas", label: "Transfer Virtual Account BCA (simulasi)", prefix: "88060" },
  { id: "va_mandiri_lunas", label: "Transfer Virtual Account Mandiri (simulasi)", prefix: "89508" },
  { id: "qris_lunas", label: "QRIS Pelunasan (simulasi)", prefix: "99012" },
];
export const CATATAN_COD = "Pelunasan sisa dilakukan COD di luar aplikasi saat serah-terima barang.";

export function buatKodeKonfirmasi() {
  const r = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `KLN-${r}`;
}

export const METODE_SUPPLIER = [
  { id: "tf_bca", label: "Transfer Bank BCA (simulasi)" },
  { id: "tf_mandiri", label: "Transfer Bank Mandiri (simulasi)" },
  { id: "qris_sup", label: "QRIS / Saldo Kulakno (simulasi)" },
  { id: "tunai_sup", label: "Tunai saat serah terima (simulasi)" },
];

export function kodePoSupplier() {
  const t = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const r = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `POS-${t}-${r}`;
}

export function buatTokenSupplier() {
  const r = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `SUP-${r}`;
}

export function nomorBayarCod(metode, kode) {
  const m = METODE_LUNAS.find((x) => x.id === metode) ?? METODE_LUNAS[0];
  const digit = String(kode || "").replace(/[^A-Z0-9]/gi, "").slice(0, 10);
  return `${m.prefix}-${digit}`;
}

export function isKuotaGagal(prod, statusDp, now = new Date()) {
  if (!prod?.batas_po || statusDp !== "sukses") return false;
  return new Date(prod.batas_po) <= now && prod.sisa_slot > 0;
}

export function hitungDP(total, persen) {
  const dp = Math.ceil((total * persen) / 100);
  return { dp, sisa: total - dp };
}

export function kodeInvoice() {
  const t = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const r = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `INV-${t}-${r}`;
}

// Nomor VA simulasi yang stabil per invoice
export function nomorVA(metode, kode) {
  const m = METODE.find((x) => x.id === metode) ?? METODE[0];
  const digit = kode.replace(/\D/g, "").padEnd(8, "0").slice(0, 8);
  return `${m.prefix}${digit}`;
}

// Cegah open redirect: hanya path internal satu-origin
export const nextAman = (v, cadangan = "/umkm") => {
  if (typeof v !== "string" || v.length > 500) return cadangan;
  // harus diawali satu "/" (bukan "//")
  if (!/^\/(?!\/)/.test(v)) return cadangan;
  // tolak backslash dan karakter kontrol (tab, newline, dll.)
  if (/[\\\u0000-\u001f\u007f]/.test(v)) return cadangan;
  // tolak backslash atau slash ter-encode di bagian path (/%5Cevil.com, /%2F...)
  const path = v.split(/[?#]/)[0];
  if (/%(5c|2f)/i.test(path)) return cadangan;
  // verifikasi akhir: hasil parsing harus tetap satu origin
  try {
    if (new URL(v, "http://x.invalid").origin !== "http://x.invalid") return cadangan;
  } catch {
    return cadangan;
  }
  return v;
};