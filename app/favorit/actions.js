"use server";
import { getProdukList } from "@/lib/data";

// Data publik saja (produk aktif). Dipakai halaman Favorit untuk memuat ID dari localStorage.
export async function produkByIds(ids) {
  const aman = (Array.isArray(ids) ? ids : []).filter((i) => typeof i === "string").slice(0, 50);
  if (aman.length === 0) return [];
  return (await getProdukList({ ids: aman, perPage: 50 })).items;
}
