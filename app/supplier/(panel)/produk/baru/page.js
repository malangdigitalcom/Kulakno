import Link from "next/link";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import ProdukFormSupplier from "../ProdukFormSupplier";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Tambah Produk — Portal Supplier Kulakno" };

export default async function ProdukBaruSupplier() {
  const { akun } = await requireSupplier("/supplier/produk/baru");
  const db = supabaseAdmin();
  const { data: kategori } = await db.from("kategori").select("id, nama").order("nama");

  const awal = {
    nama: "",
    kategori_id: "",
    harga: "",
    harga_normal: "",
    slot_total: "10",
    sisa_slot: "10",
    dp_persen: "30",
    badge: "",
    foto_url: "",
    foto_urls: [],
    deskripsi: "",
    batas_po: "",
    aktif: Boolean(akun.terverifikasi),
  };

  return (
    <div className="space-y-4">
      <div>
        <Link href="/supplier" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Produk Saya</span>
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold text-gray-900">Tambah Produk PO</h1>
      </div>
      <ProdukFormSupplier
        awal={awal}
        kategori={kategori ?? []}
        namaSupplier={akun.nama_supplier}
        terverifikasi={Boolean(akun.terverifikasi)}
      />
    </div>
  );
}
