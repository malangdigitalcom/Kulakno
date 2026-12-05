import { notFound } from "next/navigation";
import ProdukForm from "../../ProdukForm";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";

export const metadata = { title: "Ubah Produk — Admin Kulakno" };

export default async function UbahProduk({ params }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const db = supabaseAdmin();
  const [{ data: p }, { data: kategori }] = await Promise.all([
    db.from("produk").select("*").eq("id", id).maybeSingle(),
    db.from("kategori").select("id, nama").order("nama"),
  ]);
  if (!p) notFound();
  const awal = { ...p, harga: String(p.harga), harga_normal: p.harga_normal ?? "", slot_total: String(p.slot_total), sisa_slot: String(p.sisa_slot), dp_persen: String(p.dp_persen), kategori_id: p.kategori_id ?? "", badge: p.badge ?? "" };
  return (<div><h1 className="mb-4 text-xl font-bold">Ubah Produk</h1><ProdukForm awal={awal} kategori={kategori ?? []} /></div>);
}
