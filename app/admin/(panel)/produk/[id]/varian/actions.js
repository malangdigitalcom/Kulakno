"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

export async function tambahVarian(_p, fd) {
  const admin = await requireAdmin();
  const produk_id = String(fd.get("produk_id") || ""), nama = String(fd.get("nama") || "").trim().slice(0, 60);
  const harga = Number(String(fd.get("harga") || "").replace(/\D/g, ""));
  if (!UUID_RE.test(produk_id)) return { error: "Produk tidak valid." };
  if (!nama) return { error: "Nama varian wajib diisi." };
  if (!Number.isInteger(harga) || harga <= 0) return { error: "Harga harus angka lebih dari 0." };
  const db = supabaseAdmin();
  const { error } = await db.from("produk_varian").insert({ produk_id, nama, harga });
  if (error) return { error: "Gagal menyimpan varian." };
  await catatLog(db, admin, "tambah varian", nama);
  revalidatePath(`/admin/produk/${produk_id}/varian`); revalidatePath(`/produk/${produk_id}`);
  return { sukses: "Varian ditambahkan." };
}

export async function hapusVarian(fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || ""), produk_id = String(fd.get("produk_id") || "");
  if (!UUID_RE.test(id) || !UUID_RE.test(produk_id)) return;
  const db = supabaseAdmin();
  const { data } = await db.from("produk_varian").select("nama").eq("id", id).maybeSingle();
  await db.from("produk_varian").delete().eq("id", id);
  await catatLog(db, admin, "hapus varian", data?.nama ?? id);
  revalidatePath(`/admin/produk/${produk_id}/varian`); revalidatePath(`/produk/${produk_id}`);
}