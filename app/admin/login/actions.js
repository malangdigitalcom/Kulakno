"use server";
import { redirect } from "next/navigation";
import { supabaseSesi } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdmin } from "@/lib/auth";
import { catatLog } from "@/lib/log";
import { ipKlien, batasiDb } from "@/lib/ratelimit";

// US-04: login diproses di server lewat Supabase Auth
export async function masuk(_prev, formData) {
  if (!(await batasiDb(`loginadmin:${await ipKlien()}`, 10, 10 * 60_000))) {
    return { error: "Terlalu banyak percobaan login. Coba lagi nanti." };
  }
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!email || !password) return { error: "Email dan password wajib diisi.", email };
  const s = await supabaseSesi("admin");
  const { data, error } = await s.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email atau password salah.", email };
  if (data.user.app_metadata?.role !== "admin") {
    await s.auth.signOut();
    return { error: "Akun ini bukan akun admin.", email };
  }
  await catatLog(supabaseAdmin(), data.user, "login", data.user.email);
  redirect("/admin");
}

export async function keluar() {
  const admin = await getAdmin();
  if (admin) await catatLog(supabaseAdmin(), admin, "logout", admin.email);
  const s = await supabaseSesi("admin");
  await s.auth.signOut();
  redirect("/admin/login");
}