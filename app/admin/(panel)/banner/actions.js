"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

const seg = () => { revalidatePath("/"); revalidatePath("/admin/banner"); };

export async function simpanBanner(_p, fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  const v = { judul: String(fd.get("judul") || "").trim().slice(0, 100), teks: String(fd.get("teks") || "").trim().slice(0, 300), gambar_url: String(fd.get("gambar_url") || "").trim().slice(0, 500), tautan: String(fd.get("tautan") || "").trim().slice(0, 300), aktif: fd.get("aktif") === "on" };
  const errors = {};
  if (!v.judul) errors.judul = "Judul wajib diisi.";
  if (v.gambar_url && !/^https?:\/\//i.test(v.gambar_url)) errors.gambar_url = "URL gambar harus http(s).";
  if (v.tautan && !/^(https?:\/\/|\/(?!\/))/i.test(v.tautan)) errors.tautan = "Tautan harus diawali / atau http(s)://";
  if (Object.keys(errors).length) return { errors, values: v };
  const db = supabaseAdmin();
  const data = { ...v, gambar_url: v.gambar_url || null, tautan: v.tautan || null };
  if (id) { if (!UUID_RE.test(id)) return { errors: { judul: "ID tidak valid" }, values: v }; await db.from("banner").update(data).eq("id", id); }
  else await db.from("banner").insert(data);
  await catatLog(db, admin, id ? "ubah banner" : "tambah banner", v.judul);
  seg();
  redirect("/admin/banner");
}

export async function toggleBanner(fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  if (!UUID_RE.test(id)) return;
  const aktif = fd.get("aktif") === "true";
  const db = supabaseAdmin();
  const { data } = await db.from("banner").update({ aktif }).eq("id", id).select("judul").maybeSingle();
  if (data) await catatLog(db, admin, aktif ? "aktifkan banner" : "nonaktifkan banner", data.judul);
  seg();
}

export async function hapusBanner(fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  if (!UUID_RE.test(id)) return;
  const db = supabaseAdmin();
  await db.from("banner").delete().eq("id", id);
  await catatLog(db, admin, "hapus banner", id);
  seg();
}
