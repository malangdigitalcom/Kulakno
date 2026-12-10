import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import ProdukFormSupplier from "../../ProdukFormSupplier";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Ubah Produk — Portal Supplier Kulakno" };

function toWibInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(d)
    .replace(" ", "T");
}

export default async function UbahProdukSupplier({ params }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { akun } = await requireSupplier(`/supplier/produk/${id}/ubah`);
  const db = supabaseAdmin();

  const [{ data: p }, { data: kategori }] = await Promise.all([
    db
      .from("produk")
      .select("id, nama, kategori_id, harga, harga_normal, slot_total, sisa_slot, dp_persen, badge, foto_url, foto_urls, deskripsi, batas_po, aktif")
      .eq("id", id)
      .eq("supplier_id", akun.id)
      .maybeSingle(),
    db.from("kategori").select("id, nama").order("nama"),
  ]);
  if (!p) notFound();

  const awal = {
    ...p,
    harga: String(p.harga),
    harga_normal: p.harga_normal ?? "",
    slot_total: String(p.slot_total),
    sisa_slot: String(p.sisa_slot),
    dp_persen: String(p.dp_persen),
    kategori_id: p.kategori_id ?? "",
    badge: p.badge ?? "",
    batas_po: toWibInput(p.batas_po),
  };

  return (
    <div className="space-y-4">
      <div>
        <Link href="/supplier" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Produk Saya</span>
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold text-gray-900">Ubah Produk</h1>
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
