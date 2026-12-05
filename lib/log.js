import "server-only";

// US-45: catat aktivitas admin. Tabel `log_admin` dibuat di tahap E; sebelum itu error diabaikan.
export async function catatLog(db, admin, aksi, target) {
  try {
    await db.from("log_admin").insert({ admin_id: admin.id, admin_email: admin.email, aksi, target: String(target).slice(0, 200) });
  } catch {
    /* log tidak boleh menggagalkan aksi utama */
  }
}
