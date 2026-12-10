import "server-only";
import { redirect } from "next/navigation";
import { supabaseSesi } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function getAdmin() {
  const s = await supabaseSesi("admin");
  const { data: { user } } = await s.auth.getUser();
  return user && user.app_metadata?.role === "admin" ? user : null;
}

// Dipakai di layout/halaman/Server Action admin (US-06, K-02, K-03)
export async function requireAdmin() {
  const user = await getAdmin();
  if (!user) redirect("/admin/login");
  return user;
}

// US-51: sesi UMKM terpisah dari admin. Mengembalikan { user, akun } atau null
export async function getUmkm() {
  const s = await supabaseSesi("umkm");
  const { data: { user } } = await s.auth.getUser();
  if (!user) return null;
  let { data: akun, error } = await supabaseAdmin()
    .from("umkm_akun")
    .select("id, nama_umkm, nama_pemilik, kontak, email, alamat, maps_url")
    .eq("id", user.id)
    .maybeSingle();
  if (error && error.code === "42703") {
    ({ data: akun } = await supabaseAdmin()
      .from("umkm_akun")
      .select("id, nama_umkm, nama_pemilik, kontak, email")
      .eq("id", user.id)
      .maybeSingle());
  }
  return akun ? { user, akun: { alamat: "", maps_url: "", ...akun } } : null;
}

export async function requireUmkm(next = "/umkm") {
  const u = await getUmkm();
  if (!u) redirect(`/umkm/login?next=${encodeURIComponent(next)}`);
  return u;
}
