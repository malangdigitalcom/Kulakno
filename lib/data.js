import "server-only";
import { supabasePublik } from "@/lib/supabase/public";
import { UUID_RE, fotoProduk } from "@/lib/format";

const SELECT = "*, kategori:kategori_id(id, nama, slug)";
export const PER_HALAMAN = 12;
export const URUTAN = {
  termurah: ["harga", true],
  termahal: ["harga", false],
  terbaru: ["created_at", false],
};

const bersihkanQ = (q) => String(q || "").replace(/[%,()*\\]/g, " ").trim().slice(0, 60);

// US-01, US-11, US-15, US-16, US-47: satu query untuk filter + urutan + paginasi
export async function getProdukList({ q = "", kategori = "", urut = "", page = 1, perPage = PER_HALAMAN, ids = null } = {}) {
  const db = supabasePublik();
  let query = db.from("produk").select(kategori ? "*, kategori:kategori_id!inner(id, nama, slug)" : SELECT, { count: "exact" }).eq("aktif", true);
  const kata = bersihkanQ(q);
  if (kata) query = query.ilike("nama", `%${kata}%`);
  if (kategori) query = query.eq("kategori.slug", String(kategori).toLowerCase());
  if (ids) query = query.in("id", ids.filter((i) => UUID_RE.test(i)));
  if (URUTAN[urut]) query = query.order(URUTAN[urut][0], { ascending: URUTAN[urut][1] });
  else query = query.order("urutan", { ascending: true }).order("created_at", { ascending: false });
  const hal = Math.max(1, parseInt(page, 10) || 1);
  const dari = (hal - 1) * perPage;
  const { data, count, error } = await query.range(dari, dari + perPage - 1);
  if (error) {
    // nomor halaman di luar rentang -> kembalikan kosong, bukan error (US-16)
    return { items: [], total: 0, totalHalaman: 1, page: 1, error: error.message };
  }
  const total = count || 0;
  // K-01: alamat foto diganti /foto/... sebelum dikirim ke browser
  return { items: (data || []).map(fotoProduk), total, totalHalaman: Math.max(1, Math.ceil(total / perPage)), page: hal };
}

// US-02, US-32: hanya produk aktif
export async function getProduk(id) {
  if (!UUID_RE.test(String(id))) return null;
  const { data } = await supabasePublik().from("produk").select(SELECT).eq("id", id).eq("aktif", true).maybeSingle();
  return data ? fotoProduk(data) : null;
}

export async function getKategoriList() {
  const { data } = await supabasePublik().from("kategori").select("id, nama, slug").order("nama");
  return data || [];
}

// US-49
export async function getKategoriBySlug(slug) {
  const { data } = await supabasePublik().from("kategori").select("id, nama, slug").eq("slug", String(slug).toLowerCase()).maybeSingle();
  return data || null;
}

// US-17
export async function getProdukTerkait(kategoriId, exceptId, limit = 4) {
  if (!kategoriId) return [];
  const { data } = await supabasePublik().from("produk").select(SELECT).eq("kategori_id", kategoriId).eq("aktif", true).neq("id", exceptId).order("urutan").limit(limit);
  return (data || []).map(fotoProduk);
}

// US-27
export async function getSemuaIdProduk() {
  const { data } = await supabasePublik().from("produk").select("id, created_at").eq("aktif", true);
  return data || [];
}