"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

// US-39: sembunyikan / tampilkan / hapus ulasan — login diperiksa di server
export async function moderasiUlasan(formData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || ""), aksi = String(formData.get("aksi") || "");
  if (!UUID_RE.test(id)) return;
  const db = supabaseAdmin();
  const { data: u } = await db.from("ulasan").select("produk_id").eq("id", id).maybeSingle();
  if (!u) return;
  if (aksi === "hapus") await db.from("ulasan").delete().eq("id", id);
  else if (aksi === "sembunyi" || aksi === "tampil") await db.from("ulasan").update({ tampil: aksi === "tampil" }).eq("id", id);
  else return;
  await catatLog(db, admin, `ulasan ${aksi}`, id);
  revalidatePath("/admin/ulasan");
  revalidatePath(`/produk/${u.produk_id}`);
}
