// Membuat akun admin pertama (akun admin TIDAK bisa didaftarkan dari halaman publik).
// Jalankan: node --env-file=.env.local scripts/buat-admin.mjs admin@kulakno.id PasswordSementara123
import { createClient } from "@supabase/supabase-js";

const [email, password] = process.argv.slice(2);
if (!email || !password) { console.error("Pakai: node --env-file=.env.local scripts/buat-admin.mjs <email> <password>"); process.exit(1); }

// K-01: memakai nama variabel yang sama dengan aplikasi (SUPABASE_URL, SUPABASE_SECRET_KEY).
// Nama lama tetap dibaca sebagai cadangan supaya .env.local lama tidak langsung gagal.
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const kunci = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !kunci) {
  console.error("SUPABASE_URL dan SUPABASE_SECRET_KEY belum diisi di .env.local.");
  process.exit(1);
}

const db = createClient(url, kunci, { auth: { persistSession: false } });
const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { role: "admin" } });
if (error) { console.error("Gagal:", error.message); process.exit(1); }
console.log("Admin dibuat:", data.user.email, "— segera ganti password di /admin/password");
