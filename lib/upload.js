import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

const MAKS = 2 * 1024 * 1024; // 2 MB
const BUCKET = "produk-foto";

// K-07: kenali tipe gambar dari isi file (magic bytes), bukan dari nama/Content-Type kiriman klien
function deteksi(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (buf.length > 12 && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

// US-29: unggah dari server dengan service role; kembalikan { url } atau { error }
export async function uploadFoto(file) {
  if (!file || typeof file === "string" || file.size === 0) return { kosong: true };
  if (file.size > MAKS) return { error: `Ukuran foto "${file.name}" melebihi 2 MB.` };
  const buf = Buffer.from(await file.arrayBuffer());
  const tipe = deteksi(buf);
  if (!tipe) return { error: `File "${file.name}" bukan gambar JPG, PNG, atau WebP.` };
  const path = `produk/${Date.now()}-${crypto.randomUUID()}.${tipe.ext}`;
  const db = supabaseAdmin();
  const { error } = await db.storage.from(BUCKET).upload(path, buf, { contentType: tipe.mime, upsert: false });
  if (error) { console.error("[upload] foto:", error.message); return { error: "Gagal mengunggah foto. Coba lagi." }; }
  return { url: db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}
