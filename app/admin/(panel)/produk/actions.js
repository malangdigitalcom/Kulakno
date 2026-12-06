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

// US-08/US-09 (+US-29 unggah foto): cek login di server, validasi, simpan
export async function simpanProduk(_prev, formData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const hasil = validasiProduk(formData);
  const errors = { ...hasil.errors };

  // US-29: unggah foto utama & tambahan lewat server; validasi tipe + ukuran sebelum disimpan
  let fotoBaru = null;
  const utama = formData.get("foto");
  const up = await uploadFoto(utama);
  if (up.error) errors.foto = up.error; else if (up.url) fotoBaru = up.url;
  const tambahan = [];
  for (const f of formData.getAll("foto_tambahan").slice(0, 4)) {
    const r = await uploadFoto(f);
    if (r.error) { errors.foto_tambahan = r.error; break; }
    if (r.url) tambahan.push(r.url);
  }
  if (Object.keys(errors).length) return { errors, values: hasil.values };

  const data = { ...hasil.data };
  if (fotoBaru) data.foto_url = fotoBaru;
  const db = supabaseAdmin();
  if (id) {
    if (!UUID_RE.test(id)) return { errors: { _form: "ID produk tidak valid." }, values: hasil.values };
    if (tambahan.length) {
      const { data: lama } = await db.from("produk").select("foto_urls").eq("id", id).maybeSingle();
      data.foto_urls = [...(lama?.foto_urls ?? []), ...tambahan];
    }
    const { data: ok, error } = await db.from("produk").update(data).eq("id", id).select("id").maybeSingle();
    if (error || !ok) return { errors: { _form: "Produk tidak ditemukan atau gagal disimpan." }, values: hasil.values };
    await catatLog(db, admin, "ubah", data.nama);
  } else {
    if (tambahan.length) data.foto_urls = tambahan;
    const { error } = await db.from("produk").insert(data);
    if (error) { console.error("[admin/produk] simpan:", error.code); return { errors: { _form: "Gagal menyimpan produk. Coba lagi." }, values: hasil.values }; }
    await catatLog(db, admin, "tambah", data.nama);
  }
  segarkan();
  redirect("/admin");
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
