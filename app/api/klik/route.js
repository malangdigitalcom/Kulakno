import { supabaseAdmin } from "@/lib/supabase/admin";
import { ipKlien, batasi } from "@/lib/ratelimit";
import { UUID_RE } from "@/lib/format";

const TOPIK = ["produk", "request", "status", "bantuan", "keranjang"];

// US-40: hanya produk/topik + waktu. IP dipakai untuk pembatas laju saja dan TIDAK disimpan.
export async function POST(req) {
if (!(await batasiDb(`klik:${await ipKlien()}`, 30, 60_000))) return new Response(null, { status: 429 });
  let b;
  try { b = await req.json(); } catch { return new Response(null, { status: 400 }); }
  const produk_id = typeof b.produk_id === "string" && UUID_RE.test(b.produk_id) ? b.produk_id : null;
  const topik = TOPIK.includes(b.topik) ? b.topik : "produk";
  await supabaseAdmin().from("klik_wa").insert({ produk_id, topik });
  return new Response(null, { status: 204 });
}
