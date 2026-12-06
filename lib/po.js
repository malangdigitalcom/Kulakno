// Aturan DP/COD & konstanta alur PO (US-52, US-53)
export const METODE = [
  { id: "va_bca", label: "Transfer Virtual Account BCA (simulasi)", prefix: "88060" },
  { id: "va_mandiri", label: "Transfer Virtual Account Mandiri (simulasi)", prefix: "89508" },
  { id: "qris", label: "QRIS / e-wallet (simulasi)", prefix: "99012" },
];
export const STATUS_LABEL = { menunggu: "Menunggu pembayaran DP", sukses: "DP sukses", gagal: "DP gagal", batal: "Dibatalkan" };
export const CATATAN_COD = "Pelunasan sisa dilakukan COD di luar aplikasi saat serah-terima barang.";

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