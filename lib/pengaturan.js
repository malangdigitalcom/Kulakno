import "server-only";
import { supabasePublik } from "@/lib/supabase/public";
import { TOKO } from "@/lib/toko";

// US-43: profil dari database, cadangan lib/toko.js
export async function getToko() {
  try {
    const { data } = await supabasePublik().from("pengaturan").select("nama, wa, jam_buka, alamat").eq("id", 1).maybeSingle();
    if (data) return { nama: data.nama || TOKO.nama, wa: data.wa || TOKO.wa, jamBuka: data.jam_buka || TOKO.jamBuka, alamat: data.alamat || TOKO.alamat };
  } catch { /* pakai cadangan */ }
  return TOKO;
}

// Normalisasi nomor WA: hanya digit, awalan 0 -> 62, panjang 10–15
export function normalisasiWa(v) {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  return /^\d{10,15}$/.test(d) ? d : null;
}
