"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function tambahAdmin(_p, fd) {
  const admin = await requireAdmin();
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  if (!EMAIL.test(email)) return { error: "Email tidak valid." };
  if (password.length < 8 || password.length > 72) return { error: "Password 8–72 karakter." };
  const db = supabaseAdmin();
  const { error } = await db.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { role: "admin" } });
  if (error) {
    console.error("[admin/akun] tambah admin:", error.message);
    return { error: "Gagal menambah admin. Silakan coba lagi." };
  }
  await catatLog(db, admin, "tambah admin", email);
  revalidatePath("/admin/akun");
  return { sukses: `Admin ${email} ditambahkan. Minta ia mengganti password.` };
}

// Nonaktifkan / aktifkan / hapus — tidak boleh untuk akun sendiri
export async function kelolaAdmin(fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || ""), aksi = String(fd.get("aksi") || "");
  if (!UUID_RE.test(id) || id === admin.id) return;
  const db = supabaseAdmin();
  const { data } = await db.auth.admin.getUserById(id);
  if (data?.user?.app_metadata?.role !== "admin") return; // hanya akun admin
  if (aksi === "hapus") await db.auth.admin.deleteUser(id);
  else if (aksi === "nonaktifkan") await db.auth.admin.updateUserById(id, { ban_duration: "876000h" });
  else if (aksi === "aktifkan") await db.auth.admin.updateUserById(id, { ban_duration: "none" });
  else return;
  await catatLog(db, admin, `${aksi} admin`, data.user.email);
  revalidatePath("/admin/akun");
}