import "server-only";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";

// K-09/K-12: pembatas laju. batasi() = di memori (per instance, cadangan);
// batasiDb() = hitungan di Supabase, dipakai bersama oleh semua instance.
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

// Versi bersama lewat database. Jika database gagal, jatuh ke versi memori.
export async function batasiDb(kunci, maks, jendelaMs) {
  try {
    const { data, error } = await supabaseAdmin().rpc("cek_rate_limit", {
      p_kunci: kunci,
      p_maks: maks,
      p_jendela_detik: Math.ceil(jendelaMs / 1000),
    });
    if (error) throw error;
    return data === true;
  } catch {
    return batasi(kunci, maks, jendelaMs);
  }
}