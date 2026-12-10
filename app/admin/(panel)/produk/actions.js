"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { validasiProduk } from "@/lib/validasi";
import { uploadFoto } from "@/lib/upload";
import { UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

function segarkan() {
  revalidatePath("/");
  revalidatePath("/admin");
}

// Produk dibuat dan diubah oleh masing-masing Supplier di Portal Supplier (/supplier).
export async function simpanProduk() {
  await requireAdmin();
  return { errors: { _form: "Pengelolaan produk kini dilakukan melalui Portal Supplier (/supplier)." } };
}

// US-10
export async function hapusProduk(_prev, formData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!UUID_RE.test(id)) return { error: "ID produk tidak valid." };
  const db = supabaseAdmin();
  const { data: p } = await db.from("produk").select("nama").eq("id", id).maybeSingle();
  const { error } = await db.from("produk").delete().eq("id", id);
  if (error) return { error: error.code === "23503" ? "Produk masih terkait data lain. Nonaktifkan saja produk ini." : "Gagal menghapus produk. Coba lagi." };
  await catatLog(db, admin, "hapus", p?.nama ?? id);
  segarkan();
  return { ok: true };
}

// US-32: aktif/nonaktifkan
export async function toggleAktif(formData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const aktif = formData.get("aktif") === "true";
  if (!UUID_RE.test(id)) return;
  const db = supabaseAdmin();
  const { data } = await db.from("produk").update({ aktif }).eq("id", id).select("nama").maybeSingle();
  if (data) await catatLog(db, admin, aktif ? "aktifkan" : "nonaktifkan", data.nama);
  revalidatePath("/");
  revalidatePath(`/produk/${id}`);
  revalidatePath("/admin");
}

// US-47: naik/turunkan urutan — tukar posisi dengan tetangga lalu nomori ulang 1..n secara konsisten
export async function geserUrutan(formData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || ""), arah = formData.get("arah") === "naik" ? -1 : 1;
  if (!UUID_RE.test(id)) return;
  const db = supabaseAdmin();
  const { data } = await db.from("produk").select("id").order("urutan").order("created_at", { ascending: false });
  const ids = (data ?? []).map((p) => p.id);
  const i = ids.indexOf(id), j = i + arah;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await Promise.all(ids.map((pid, n) => db.from("produk").update({ urutan: n + 1 }).eq("id", pid)));
  const { data: pr } = await db.from("produk").select("nama").eq("id", id).maybeSingle();
  await catatLog(db, admin, arah < 0 ? "naikkan urutan" : "turunkan urutan", pr?.nama ?? id);
  segarkan();
}
