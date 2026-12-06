"use server";
import { getAdmin } from "@/lib/auth";
import { supabaseSesi } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { catatLog } from "@/lib/log";

// US-05 + US-06: cek sesi admin & validasi ulang di server
export async function gantiPassword(_prev, formData) {
  const admin = await getAdmin();
  if (!admin) return { error: "Sesi berakhir, silakan login ulang." };
  const baru = String(formData.get("baru") || "");
  const konfirmasi = String(formData.get("konfirmasi") || "");
  if (baru.length < 8) return { error: "Password baru minimal 8 karakter." };
  if (baru.length > 72) return { error: "Password maksimal 72 karakter." };
  if (baru !== konfirmasi) return { error: "Konfirmasi password tidak sama." };
  const s = await supabaseSesi("admin");
  const { error } = await s.auth.updateUser({ password: baru });
  if (error) { console.error("[admin/password] ganti:", error.code); return { error: "Gagal mengganti password. Coba lagi." }; }
  await catatLog(supabaseAdmin(), admin, "ganti password", admin.email); // masuk Log (US-45)
  return { sukses: "Password berhasil diganti." };
}