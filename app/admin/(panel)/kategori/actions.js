"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { slugify, UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

const segarkan = () => { revalidatePath("/"); revalidatePath("/admin/kategori"); revalidatePath("/admin"); };
const nm = (v) => String(v || "").trim().slice(0, 60);

// US-31: semua aksi memeriksa login di server
export async function tambahKategori(_p, fd) {
  const admin = await requireAdmin();
  const nama = nm(fd.get("nama"));
  if (!nama) return { error: "Nama kategori wajib diisi." };
  const slug = slugify(nama);
  if (!slug) return { error: "Nama kategori tidak valid." };
  const db = supabaseAdmin();
  const { error } = await db.from("kategori").insert({ nama, slug });
  if (error) return { error: error.code === "23505" ? "Kategori dengan nama itu sudah ada." : "Gagal menambah kategori." };
  await catatLog(db, admin, "tambah kategori", nama);
  segarkan();
  return { sukses: "Kategori ditambahkan." };
}

export async function ubahKategori(_p, fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || ""), nama = nm(fd.get("nama"));
  if (!UUID_RE.test(id)) return { error: "ID tidak valid." };
  if (!nama || !slugify(nama)) return { error: "Nama kategori wajib diisi." };
  const db = supabaseAdmin();
  const { error } = await db.from("kategori").update({ nama, slug: slugify(nama) }).eq("id", id);
  if (error) return { error: error.code === "23505" ? "Nama kategori sudah dipakai." : "Gagal mengubah kategori." };
  await catatLog(db, admin, "ubah kategori", nama);
  segarkan();
  return { sukses: "Tersimpan." };
}

export async function hapusKategori(_p, fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  if (!UUID_RE.test(id)) return { error: "ID tidak valid." };
  const db = supabaseAdmin();
  // tolak jika masih dipakai produk
  const { count } = await db.from("produk").select("id", { count: "exact", head: true }).eq("kategori_id", id);
  if (count > 0) return { error: `Tidak bisa dihapus: masih dipakai ${count} produk. Pindahkan produknya dulu.` };
  const { error } = await db.from("kategori").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus kategori." };
  await catatLog(db, admin, "hapus kategori", id);
  segarkan();
  return { sukses: "Kategori dihapus." };
}
