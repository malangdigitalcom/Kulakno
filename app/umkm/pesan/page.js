import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { getProduk } from "@/lib/data";
import { getVarian } from "@/lib/data-lanjut";
import { rupiah, UUID_RE } from "@/lib/format";
import { hitungDP } from "@/lib/po";
import Ikon from "@/components/Ikon";
import UmkmNav from "../UmkmNav";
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

  const tutupPo = Boolean(p.batas_po && new Date(p.batas_po) <= new Date());
  if (p.sisa_slot <= 0 || tutupPo) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <UmkmNav />
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <p className="font-semibold">
            {tutupPo ? `Batas waktu PO untuk ${p.nama} sudah berakhir.` : `Slot untuk ${p.nama} sudah penuh.`}
          </p>
          <Link href={`/produk/${p.id}`} className="mt-3 inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-4 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50">
            Kembali ke produk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <UmkmNav />

      <div>
        <Link href={`/produk/${p.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke detail produk</span>
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Konfirmasi Pesanan Slot PO</h1>
      </div>

      <dl className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <div className="flex flex-col gap-0.5 py-2 first:pt-0 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-gray-500">Item</dt>
          <dd className="font-semibold text-gray-900 sm:text-right">{p.nama}{varian && ` (${varian.nama})`}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-gray-500">Supplier</dt>
          <dd className="text-right text-gray-800">{p.supplier || "-"}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-gray-500">Harga / slot</dt>
          <dd className="font-mono tabular-nums text-gray-900">{rupiah(harga)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-gray-500">Jumlah slot</dt>
          <dd className="font-mono tabular-nums text-gray-900">{jumlah} <span className="text-xs text-gray-500">(sisa {p.sisa_slot})</span></dd>
        </div>
        <div className="flex justify-between gap-4 py-2 font-bold">
          <dt className="text-gray-900">Total</dt>
          <dd className="font-mono tabular-nums text-gray-900">{rupiah(total)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-gray-700">DP ({p.dp_persen}%) dibayar sekarang</dt>
          <dd className="font-mono font-bold tabular-nums text-emerald-700">{rupiah(dp)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2 last:pb-0">
          <dt className="text-gray-500">Sisa pelunasan (COD di luar aplikasi)</dt>
          <dd className="font-mono font-medium tabular-nums text-gray-900">{rupiah(sisa)}</dd>
        </div>
      </dl>

      <FormPesan produkId={p.id} varianId={varian?.id ?? ""} jumlah={jumlah} />
      <p className="text-xs leading-relaxed text-gray-500">
        Slot dikurangi saat pembayaran DP berhasil. Pembayaran di aplikasi ini adalah <b>simulasi</b>.
      </p>
    </div>
  );
}
