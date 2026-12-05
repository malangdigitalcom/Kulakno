import "server-only";
import { supabasePublik } from "@/lib/supabase/public";
import { UUID_RE } from "@/lib/format";

// US-38/39: hanya ulasan yang tampil (RLS juga menyaring)
export async function getUlasan(produkId) {
  if (!UUID_RE.test(String(produkId))) return { daftar: [], rata: 0 };
  const { data } = await supabasePublik().from("ulasan").select("id, nama, rating, komentar, created_at").eq("produk_id", produkId).eq("tampil", true).order("created_at", { ascending: false }).limit(50);
  const daftar = data ?? [];
  const rata = daftar.length ? daftar.reduce((s, u) => s + u.rating, 0) / daftar.length : 0;
  return { daftar, rata };
}

// US-48
export async function getVarian(produkId) {
  const { data } = await supabasePublik().from("produk_varian").select("id, nama, harga").eq("produk_id", produkId).order("harga");
  return data ?? [];
}

// US-42
export async function getBannerAktif() {
  const { data } = await supabasePublik().from("banner").select("id, judul, teks, gambar_url, tautan").eq("aktif", true).order("created_at", { ascending: false }).limit(3);
  return data ?? [];
}
