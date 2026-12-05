"use server";
import { requireAdmin } from "@/lib/auth";
import { tanyaGemini } from "@/lib/ai";

// US-14: buat deskripsi dari nama + kategori. Kunci API hanya ada di server.
export async function buatDeskripsi(nama, kategori) {
  await requireAdmin();
  const n = String(nama || "").trim().slice(0, 120);
  const k = String(kategori || "").trim().slice(0, 60);
  if (!n) return { error: "Isi nama produk terlebih dahulu." };
  return tanyaGemini({
    sistem: "Kamu penulis katalog bahan baku & kemasan untuk UMKM Indonesia. Tulis deskripsi singkat (2–3 kalimat, maks 400 karakter) dalam Bahasa Indonesia, tanpa markdown, tanpa mengarang angka atau merek yang tidak disebut.",
    pesan: `Nama produk: ${n}\nKategori: ${k || "-"}`,
    maxTokens: 512,
  });
}
