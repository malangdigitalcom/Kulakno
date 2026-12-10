"use server";
import { redirect } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getProduk } from "@/lib/data";
import { getVarian } from "@/lib/data-lanjut";
import { UUID_RE } from "@/lib/format";
import { hitungDP, kodeInvoice, CATATAN_COD } from "@/lib/po";
import { batasi } from "@/lib/ratelimit";

// US-52: buat pesanan 'menunggu'. Harga & DP dihitung ULANG di server dari database (jangan percaya klien).
export async function buatPesanan(_p, fd) {
  const produkId = String(fd.get("produk") || ""), varianId = String(fd.get("varian") || "");
  const { akun } = await requireUmkm(`/umkm/pesan?produk=${produkId}`);
  if (akun.terverifikasi === false) {
    return { error: "Akun UMKM Anda masih menunggu verifikasi Admin Kulakno sebelum dapat memesan slot PO." };
  }
  const jumlah = parseInt(fd.get("jumlah"), 10);
  if (!UUID_RE.test(produkId)) return { error: "Produk tidak valid." };
  if (!Number.isInteger(jumlah) || jumlah < 1) return { error: "Jumlah slot minimal 1." };
  if (!(await batasi(`po:${akun.id}`, 10, 10 * 60_000))) return { error: "Terlalu banyak pesanan dalam waktu singkat." };
  const p = await getProduk(produkId);
  if (!p) return { error: "Produk tidak ditemukan atau sudah tidak aktif." };
  if (p.batas_po && new Date(p.batas_po) <= new Date()) return { error: "Batas waktu PO produk ini sudah berakhir." };
  if (p.sisa_slot <= 0) return { error: "Slot sudah penuh." };
  if (jumlah > p.sisa_slot) return { error: `Jumlah melebihi sisa slot (${p.sisa_slot}).` };

  let harga = p.harga, namaVarian = null;
  if (varianId) {
    const v = (await getVarian(produkId)).find((x) => x.id === varianId);
    if (!v) return { error: "Varian tidak valid." };
    harga = v.harga; namaVarian = v.nama;
  }
  const total = harga * jumlah;
  const { dp, sisa } = hitungDP(total, p.dp_persen);
  const { data, error } = await supabaseAdmin().from("pesanan_po").insert({
    kode_invoice: kodeInvoice(), umkm_id: akun.id, nama_umkm: akun.nama_umkm, produk_id: p.id, nama_produk: p.nama,
    supplier: p.supplier, varian: namaVarian, jumlah, harga_satuan: harga, total, dp_persen: p.dp_persen, dp_nominal: dp, sisa_cod: sisa,
    status_dp: "menunggu", catatan_cod: CATATAN_COD,
  }).select("id").single();
  if (error) return { error: "Gagal membuat pesanan. Coba lagi." };
  redirect(`/umkm/bayar/${data.id}`);
}
