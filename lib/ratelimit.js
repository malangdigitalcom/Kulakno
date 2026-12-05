import "server-only";
import { headers } from "next/headers";

// K-09: pembatas laju sederhana di memori (per instance server). Cukup untuk penyalahgunaan dasar;
// untuk skala besar ganti dengan Upstash/Redis.
const bucket = new Map();

export async function ipKlien() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "lokal";
}

// true = boleh lanjut, false = kena batas
export function batasi(kunci, maks, jendelaMs) {
  const sekarang = Date.now();
  const daftar = (bucket.get(kunci) || []).filter((t) => sekarang - t < jendelaMs);
  if (daftar.length >= maks) { bucket.set(kunci, daftar); return false; }
  daftar.push(sekarang);
  bucket.set(kunci, daftar);
  if (bucket.size > 5000) for (const [k, v] of bucket) if (!v.some((t) => sekarang - t < jendelaMs)) bucket.delete(k);
  return true;
}
