import Link from "next/link";
import ProdukForm from "../ProdukForm";
import { supabaseAdmin } from "@/lib/supabase/admin";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Tambah Produk — Admin Kulakno" };

export default async function ProdukBaru() {
  const { data: kategori } = await supabaseAdmin().from("kategori").select("id, nama").order("nama");
  const awal = { nama: "", kategori_id: "", harga: "", harga_normal: "", deskripsi: "", foto_url: "", supplier: "", slot_total: "0", sisa_slot: "0", dp_persen: "30", badge: "", batas_po: "", aktif: true };
  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Produk</span>
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Tambah Produk Kulakan</h1>
      </div>
      <ProdukForm awal={awal} kategori={kategori ?? []} />
    </div>
  );
}
