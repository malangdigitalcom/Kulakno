"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { parseCsv } from "@/lib/csv";
import { validasiProduk } from "@/lib/validasi";
import { catatLog } from "@/lib/log";

const KOLOM = ["nama", "kategori", "harga", "harga_normal", "supplier", "slot_total", "deskripsi"];

// US-46: validasi per baris (nomor baris dilaporkan), baris valid disimpan sekaligus
export async function imporCsv(_p, fd) {
  const admin = await requireAdmin();
  const file = fd.get("file");
  if (!file || typeof file === "string" || file.size === 0) return { error: "Pilih file CSV terlebih dahulu." };
  if (file.size > 1024 * 1024) return { error: "File CSV maksimal 1 MB." };
  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { error: "CSV kosong atau tidak punya baris data." };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const hilang = ["nama", "harga"].filter((k) => !header.includes(k));
  if (hilang.length) return { error: `Kolom wajib tidak ada: ${hilang.join(", ")}.` };
  if (rows.length > 501) return { error: "Maksimal 500 baris per impor." };

  const db = supabaseAdmin();
  const { data: kat } = await db.from("kategori").select("id, nama");
  const petaKat = new Map((kat ?? []).map((k) => [k.nama.toLowerCase(), k.id]));
  const valid = [], gagal = [];
  rows.slice(1).forEach((r, i) => {
    const nomor = i + 2; // nomor baris di file (header = baris 1)
    const o = Object.fromEntries(header.map((h, idx) => [h, (r[idx] ?? "").trim()]).filter(([h]) => KOLOM.includes(h)));
    const katNama = (o.kategori || "").toLowerCase();
    if (katNama && !petaKat.has(katNama)) return gagal.push({ baris: nomor, pesan: `Kategori "${o.kategori}" tidak ada.` });
    const hasil = validasiProduk({ get: (k) => (k === "kategori_id" ? petaKat.get(katNama) ?? "" : k === "sisa_slot" ? o.slot_total || "0" : k === "aktif" ? "on" : o[k]) });
    if (!hasil.ok) return gagal.push({ baris: nomor, pesan: Object.values(hasil.errors).join(" ") });
    valid.push(hasil.data);
  });
  if (valid.length) {
    const { error } = await db.from("produk").insert(valid);
    if (error) { console.error("[admin/impor] simpan:", error.code); return { error: "Gagal menyimpan ke database. Periksa isi file lalu coba lagi." }; }
    await catatLog(db, admin, "impor csv", `${valid.length} produk`);
    revalidatePath("/"); revalidatePath("/admin");
  }
  return { berhasil: valid.length, gagal };
}
