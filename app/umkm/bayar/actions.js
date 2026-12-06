"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { METODE } from "@/lib/po";
import { batasiDb } from "@/lib/ratelimit";

// US-52/US-53/K-10/K-11: status DP tercatat; slot berkurang atomik lewat fungsi database
export async function prosesSimulasi(fd) {
  const id = String(fd.get("id") || ""), aksi = String(fd.get("aksi") || "");
  const { akun } = await requireUmkm(`/umkm/bayar/${id}`);
  if (!UUID_RE.test(id)) redirect("/umkm");
  if (!(await batasiDb(`bayar:${akun.id}`, 20, 10 * 60_000))) redirect(`/umkm/bayar/${id}?info=lain`);
  const metode = METODE.some((m) => m.id === fd.get("metode")) ? String(fd.get("metode")) : METODE[0].id;
  const db = supabaseAdmin();
  // hanya pesanan milik UMKM ini yang masih menunggu
  const { data: p } = await db.from("pesanan_po").select("id, status_dp").eq("id", id).eq("umkm_id", akun.id).maybeSingle();
  if (!p) redirect("/umkm");
  if (p.status_dp !== "menunggu") redirect(p.status_dp === "sukses" ? `/umkm/bill/${id}` : `/umkm/bayar/${id}`);

  if (aksi === "sukses") {
    await db.from("pesanan_po").update({ metode }).eq("id", id);
    const { data: hasil } = await db.rpc("bayar_dp_sukses", { p_pesanan: id });
    revalidatePath("/"); revalidatePath(`/produk`); revalidatePath("/admin"); revalidatePath("/admin/pesanan");
    if (hasil === "sukses") redirect(`/umkm/bill/${id}`);
    redirect(`/umkm/bayar/${id}?info=${hasil === "slot_kurang" ? "slot" : "lain"}`);
  }
  if (aksi === "gagal" || aksi === "batal") {
    await db.from("pesanan_po").update({ status_dp: aksi, metode }).eq("id", id).eq("status_dp", "menunggu");
    revalidatePath("/admin/pesanan");
  }
  redirect(`/umkm/bayar/${id}`);
}
