import ProdukForm from "../ProdukForm";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const metadata = { title: "Tambah Produk — Admin Kulakno" };

export default async function ProdukBaru() {
  const { data: kategori } = await supabaseAdmin().from("kategori").select("id, nama").order("nama");
  const awal = { nama: "", kategori_id: "", harga: "", harga_normal: "", deskripsi: "", foto_url: "", supplier: "", slot_total: "0", sisa_slot: "0", dp_persen: "30", badge: "", aktif: true };
  return (<div><h1 className="mb-4 text-xl font-bold">Tambah Produk Kulakan</h1><ProdukForm awal={awal} kategori={kategori ?? []} /></div>);
}
