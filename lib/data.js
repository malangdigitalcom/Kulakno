import "server-only";
import { supabasePublik } from "@/lib/supabase/public";
import { UUID_RE, fotoProduk } from "@/lib/format";

const SELECT = "*, kategori:kategori_id(id, nama, slug)";
export const PER_HALAMAN = 12;
export const URUTAN = {
  termurah: ["harga", true],
  termahal: ["harga", false],
  terbaru: ["created_at", false],
  po_terlama: ["batas_po", false],
  po_segera: ["batas_po", true],
};

const bersihkanQ = (q) => String(q || "").replace(/[%,()*\\]/g, " ").trim().slice(0, 60);

// US-01, US-11, US-15, US-16, US-47: satu query untuk filter + urutan + paginasi
export async function getProdukList({
  q = "",
  kategori = "",
  urut = "",
  po = "",
  label = "",
  page = 1,
  perPage = PER_HALAMAN,
  ids = null,
} = {}) {
  const db = supabasePublik();
  let query = db
    .from("produk")
    .select(kategori ? "*, kategori:kategori_id!inner(id, nama, slug)" : SELECT, { count: "exact" })
    .eq("aktif", true);

  const kata = bersihkanQ(q);
  if (kata) query = query.ilike("nama", `%${kata}%`);
  if (kategori) query = query.eq("kategori.slug", String(kategori).toLowerCase());

  if (Array.isArray(ids)) {
    const validIds = ids.filter((i) => UUID_RE.test(i)).slice(0, 50);
    if (validIds.length === 0) {
      return { items: [], total: 0, totalHalaman: 1, page: 1 };
    }
    query = query.in("id", validIds);
  }

  // Filter label/badge promo
  if (label === "baru") query = query.eq("badge", "Baru");
  else if (label === "terlaris") query = query.eq("badge", "Terlaris");
  else if (label === "hemat") query = query.eq("badge", "Hemat Grosir");

  // Filter masa/status PO berdasarkan batas_po & sisa_slot
  const sekarang = new Date();
  const sekarangIso = sekarang.toISOString();
  if (po === "buka") {
    query = query.gt("sisa_slot", 0).or(`batas_po.is.null,batas_po.gt.${sekarangIso}`);
  } else if (po === "segera") {
    const duaHariIso = new Date(sekarang.getTime() + 2 * 86400000).toISOString();
    query = query.gt("sisa_slot", 0).gt("batas_po", sekarangIso).lte("batas_po", duaHariIso);
  } else if (po === "minggu") {
    const tujuhHariIso = new Date(sekarang.getTime() + 7 * 86400000).toISOString();
    query = query.gt("sisa_slot", 0).gt("batas_po", sekarangIso).lte("batas_po", tujuhHariIso);
  } else if (po === "panjang") {
    const tigaHariIso = new Date(sekarang.getTime() + 3 * 86400000).toISOString();
    query = query.gt("sisa_slot", 0).or(`batas_po.is.null,batas_po.gt.${tigaHariIso}`);
  } else if (po === "tutup") {
    query = query.lte("batas_po", sekarangIso);
  }

  // Urutan
  if (urut === "po_terlama") {
    query = query.order("batas_po", { ascending: false, nullsFirst: true }).order("created_at", { ascending: false });
  } else if (urut === "po_segera") {
    query = query.order("batas_po", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });
  } else if (urut === "terlaris") {
    query = query.order("sisa_slot", { ascending: true }).order("slot_total", { ascending: false });
  } else if (URUTAN[urut]) {
    query = query.order(URUTAN[urut][0], { ascending: URUTAN[urut][1] });
  } else {
    query = query.order("urutan", { ascending: true }).order("created_at", { ascending: false });
  }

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

// US-56/US-57: hanya kolom publik untuk rekomendasi katalog di kalkulator HPP
export async function getProdukHarga() {
  const db = supabasePublik();
  let { data, error } = await db
    .from("produk")
    .select("id, nama, harga, harga_normal, sisa_slot, slot_total, badge, batas_po, satuan, isi_per_slot, kategori:kategori_id(nama)")
    .eq("aktif", true)
    .order("urutan", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error && error.code === "42703") {
    ({ data, error } = await db
      .from("produk")
      .select("id, nama, harga, harga_normal, sisa_slot, slot_total, badge, batas_po, kategori:kategori_id(nama)")
      .eq("aktif", true)
      .order("urutan", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(100));
  }

  if (error && error.code === "42703") {
    ({ data } = await db
      .from("produk")
      .select("id, nama, harga, harga_normal, sisa_slot, slot_total, badge, kategori:kategori_id(nama)")
      .eq("aktif", true)
      .order("urutan", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(100));
  }

  return data || [];
}
