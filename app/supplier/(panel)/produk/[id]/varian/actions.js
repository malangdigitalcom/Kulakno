"use server";
import { revalidatePath } from "next/cache";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";

export async function tambahVarianSupplier(_prev, fd) {
  const { akun } = await requireSupplier("/supplier");
  const produk_id = String(fd.get("produk_id") || "");
  const nama = String(fd.get("nama") || "").trim().slice(0, 60);
  const harga = Number(String(fd.get("harga") || "").replace(/\D/g, ""));

  if (!UUID_RE.test(produk_id)) return { error: "Produk tidak valid." };
  if (!nama) return { error: "Nama varian wajib diisi." };
  if (!Number.isInteger(harga) || harga <= 0) return { error: "Harga harus angka lebih dari 0." };

  const db = supabaseAdmin();
  const { data: prod } = await db
    .from("produk")
    .select("id")
    .eq("id", produk_id)
    .eq("supplier_id", akun.id)
    .maybeSingle();
  if (!prod) return { error: "Produk tidak ditemukan di akun Anda." };

  const { error } = await db.from("produk_varian").insert({ produk_id, nama, harga });
  if (error) return { error: "Gagal menyimpan varian." };

  revalidatePath(`/supplier/produk/${produk_id}/varian`);
  revalidatePath(`/produk/${produk_id}`);
  return { sukses: "Varian ditambahkan." };
}

export async function hapusVarianSupplier(fd) {
  const { akun } = await requireSupplier("/supplier");
  const id = String(fd.get("id") || "");
  const produk_id = String(fd.get("produk_id") || "");
  if (!UUID_RE.test(id) || !UUID_RE.test(produk_id)) return;

  const db = supabaseAdmin();
  const { data: prod } = await db
    .from("produk")
    .select("id")
    .eq("id", produk_id)
    .eq("supplier_id", akun.id)
    .maybeSingle();
  if (!prod) return;

  await db.from("produk_varian").delete().eq("id", id).eq("produk_id", produk_id);
  revalidatePath(`/supplier/produk/${produk_id}/varian`);
  revalidatePath(`/produk/${produk_id}`);
}
