import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { getProduk } from "@/lib/data";
import { getVarian } from "@/lib/data-lanjut";
import { rupiah, UUID_RE } from "@/lib/format";
import { hitungDP } from "@/lib/po";
import FormPesan from "./FormPesan";

export const metadata = { title: "Pesan Slot PO — Kulakno" };
export const dynamic = "force-dynamic";

export default async function PesanSlot({ searchParams }) {
  const sp = await searchParams;
  const produkId = String(sp.produk || "");
  // US-51: belum login -> diarahkan ke login/daftar dulu
  await requireUmkm(`/umkm/pesan?${new URLSearchParams({ produk: produkId, ...(sp.jumlah ? { jumlah: String(sp.jumlah) } : {}), ...(sp.varian ? { varian: String(sp.varian) } : {}) })}`);
  if (!UUID_RE.test(produkId)) notFound();
  const p = await getProduk(produkId);
  if (!p) notFound();
  const varian = (await getVarian(p.id)).find((v) => v.id === sp.varian) ?? null;
  const harga = varian ? varian.harga : p.harga;
  const jumlah = Math.min(Math.max(1, parseInt(sp.jumlah, 10) || 1), Math.max(1, p.sisa_slot));
  const total = harga * jumlah;
  const { dp, sisa } = hitungDP(total, p.dp_persen);
  if (p.sisa_slot <= 0) return <p className="rounded-lg border p-8 text-center">Slot untuk <b>{p.nama}</b> sudah penuh. <Link href={`/produk/${p.id}`} className="text-emerald-700 underline">Kembali</Link></p>;
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-xl font-bold">Konfirmasi Pesanan Slot PO</h1>
      <dl className="space-y-1 rounded-xl border bg-white p-4 text-sm">
        <div className="flex justify-between"><dt>Item</dt><dd className="font-medium">{p.nama}{varian && ` (${varian.nama})`}</dd></div>
        <div className="flex justify-between"><dt>Supplier</dt><dd>{p.supplier || "-"}</dd></div>
        <div className="flex justify-between"><dt>Harga / slot</dt><dd>{rupiah(harga)}</dd></div>
        <div className="flex justify-between"><dt>Jumlah slot</dt><dd>{jumlah} (sisa {p.sisa_slot})</dd></div>
        <div className="flex justify-between border-t pt-1 font-bold"><dt>Total</dt><dd>{rupiah(total)}</dd></div>
        <div className="flex justify-between"><dt>DP ({p.dp_persen}%) dibayar sekarang</dt><dd className="font-semibold text-emerald-700">{rupiah(dp)}</dd></div>
        <div className="flex justify-between"><dt>Sisa pelunasan (COD di luar aplikasi)</dt><dd>{rupiah(sisa)}</dd></div>
      </dl>
      <FormPesan produkId={p.id} varianId={varian?.id ?? ""} jumlah={jumlah} />
      <p className="text-xs text-gray-500">Slot dikurangi saat pembayaran DP berhasil. Pembayaran di aplikasi ini adalah <b>simulasi</b>.</p>
    </div>
  );
}
