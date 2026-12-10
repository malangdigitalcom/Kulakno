"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { validasiProduk } from "@/lib/validasi";
import { uploadFoto } from "@/lib/upload";
import { UUID_RE } from "@/lib/format";

function segarkan(id) {
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/supplier");
  revalidatePath("/admin");
  if (id) revalidatePath(`/produk/${id}`);
}

export async function simpanProdukSupplier(_prev, formData) {
  const { akun } = await requireSupplier();
  const id = String(formData.get("id") || "");
  const hasil = validasiProduk(formData);
  const errors = { ...hasil.errors };

  let fotoBaru = null;
  const utama = formData.get("foto");
  const up = await uploadFoto(utama);
  if (up.error) errors.foto = up.error;
  else if (up.url) fotoBaru = up.url;

  const tambahan = [];
  for (const f of formData.getAll("foto_tambahan").slice(0, 4)) {
    const r = await uploadFoto(f);
    if (r.error) {
      errors.foto_tambahan = r.error;
      break;
    }
    if (r.url) tambahan.push(r.url);
  }
  if (Object.keys(errors).length) return { errors, values: hasil.values };

  const data = {
    ...hasil.data,
    supplier: akun.nama_supplier,
    supplier_id: akun.id,
    aktif: akun.terverifikasi ? hasil.data.aktif : false,
  };
  if (fotoBaru) data.foto_url = fotoBaru;

  const db = supabaseAdmin();
  if (id) {
    if (!UUID_RE.test(id)) return { errors: { _form: "ID produk tidak valid." }, values: hasil.values };
    if (tambahan.length) {
      const { data: lama } = await db
        .from("produk")
        .select("foto_urls")
        .eq("id", id)
        .eq("supplier_id", akun.id)
        .maybeSingle();
      if (!lama) return { errors: { _form: "Produk tidak ditemukan di akun Anda." }, values: hasil.values };
      data.foto_urls = [...(lama.foto_urls ?? []), ...tambahan];
    }
    const { data: ok, error } = await db
      .from("produk")
      .update(data)
      .eq("id", id)
      .eq("supplier_id", akun.id)
      .select("id")
      .maybeSingle();
    if (error || !ok) {
      return { errors: { _form: "Produk tidak ditemukan atau gagal disimpan." }, values: hasil.values };
    }
  } else {
    if (tambahan.length) data.foto_urls = tambahan;
    const { error } = await db.from("produk").insert(data);
    if (error) {
      return { errors: { _form: "Gagal menyimpan produk. Coba lagi." }, values: hasil.values };
    }
  }

  segarkan(id);
  redirect("/supplier");
}

export async function hapusProdukSupplier(_prev, formData) {
  const { akun } = await requireSupplier();
  const id = String(formData.get("id") || "");
  if (!UUID_RE.test(id)) return { error: "ID produk tidak valid." };
  const db = supabaseAdmin();
  const { data: ada } = await db
    .from("produk")
    .select("id")
    .eq("id", id)
    .eq("supplier_id", akun.id)
    .maybeSingle();
  if (!ada) return { error: "Produk tidak ditemukan di akun Anda." };

  const { error } = await db
    .from("produk")
    .delete()
    .eq("id", id)
    .eq("supplier_id", akun.id);
  if (error) {
    return {
      error:
        error.code === "23503"
          ? "Produk masih terkait pesanan/data lain. Nonaktifkan saja produk ini."
          : "Gagal menghapus produk. Coba lagi.",
    };
  }
  segarkan(id);
  return { ok: true };
}

export async function toggleAktifSupplier(formData) {
  const { akun } = await requireSupplier();
  if (!akun.terverifikasi) return;
  const id = String(formData.get("id") || "");
  const aktif = formData.get("aktif") === "true";
  if (!UUID_RE.test(id)) return;
  await supabaseAdmin()
    .from("produk")
    .update({ aktif })
    .eq("id", id)
    .eq("supplier_id", akun.id);
  segarkan(id);
}

export async function geserUrutanSupplier(formData) {
  const { akun } = await requireSupplier();
  const id = String(formData.get("id") || "");
  const arah = formData.get("arah") === "naik" ? -1 : 1;
  if (!UUID_RE.test(id)) return;
  const db = supabaseAdmin();
  const { data } = await db
    .from("produk")
    .select("id")
    .eq("supplier_id", akun.id)
    .order("urutan")
    .order("created_at", { ascending: false });
  const ids = (data ?? []).map((p) => p.id);
  const i = ids.indexOf(id), j = i + arah;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await Promise.all(
    ids.map((pid, n) => db.from("produk").update({ urutan: n + 1 }).eq("id", pid).eq("supplier_id", akun.id))
  );
  segarkan(id);
}
