import { TOKO } from "@/lib/toko";

export const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(n) || 0);

export const slugify = (s) =>
  String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " dan ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// K-01: alamat Supabase Storage tidak dikirim ke browser. Foto dilayani lewat /foto/* (rewrites di next.config.mjs).
// Alamat di database tetap utuh; hanya tampilan publik yang diubah.
const PREFIX_FOTO = /^https?:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/public\/produk-foto\//i;
export const fotoAman = (u) => (typeof u === "string" ? u.replace(PREFIX_FOTO, "/foto/") : u);
export const fotoProduk = (p) =>
  p && { ...p, foto_url: fotoAman(p.foto_url), foto_urls: (p.foto_urls ?? []).map(fotoAman) };

export const waUrl = (nomor, teks) =>
  `https://wa.me/${String(nomor || TOKO.wa).replace(/\D/g, "")}?text=${encodeURIComponent(teks)}`;

// Template CS: Nama, UMKM, Kebutuhan (US-03, US-55)
export const KEBUTUHAN = {
  request: "Request barang — saya ingin mengajukan pengadaan [Nama Barang / Kemasan / Perkiraan Jumlah] untuk kebutuhan usaha kami.",
  status: "Tanya status — mohon info status PO/slot/jadwal pengambilan untuk [Nama Item / Kode Pesanan] (atau info saat item sedang habis/penuh).",
  bantuan: "Bantuan / kendala lainnya — [Jelaskan kendala pembayaran DP, perubahan data, atau pertanyaan lain].",
};

export function templateCS(kebutuhan, nama = "CS Kulakno") {
  return [
    `Halo ${nama}, saya ingin menghubungi CS:`,
    "- Nama: [Isi Nama Anda]",
    "- UMKM: [Isi Nama UMKM / Usaha Anda]",
    `- Kebutuhan: ${kebutuhan}`,
  ].join("\n");
}

// Pesan pesan-slot untuk satu produk (US-03, US-12, US-48)
export function pesanProduk({ produk, jumlah = 1, varian = null }) {
  const harga = varian ? varian.harga : produk.harga;
  const baris = [
    `- Item: ${produk.nama}`,
    varian ? `- Varian: ${varian.nama}` : null,
    `- Harga/slot: ${rupiah(harga)}`,
    `- Jumlah slot: ${jumlah}`,
    `- Estimasi total: ${rupiah(harga * jumlah)}`,
  ].filter(Boolean);
  return templateCS(`Pesan slot PO\n${baris.join("\n")}`);
}