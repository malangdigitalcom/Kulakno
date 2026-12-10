import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getToko } from "@/lib/pengaturan";
import { rupiah, UUID_RE } from "@/lib/format";
import { isKuotaGagal, METODE } from "@/lib/po";
import Ikon from "@/components/Ikon";
import UmkmNav from "../../UmkmNav";
import PrintButton from "../../bill/PrintButton";

export const metadata = { title: "Dokumen Refund DP — Kulakno" };
export const dynamic = "force-dynamic";

// Dokumen resmi pengembalian DP 100% milik UMKM yang bersangkutan (dilindungi requireUmkm + umkm_id)
export default async function DokumenRefundUmkm({ params }) {
  const { id } = await params;
  const { akun } = await requireUmkm(`/umkm/refund/${id}`);
  if (!UUID_RE.test(id)) notFound();

  const db = supabaseAdmin();
  const [{ data: p }, toko] = await Promise.all([
    db
      .from("pesanan_po")
      .select("*")
      .eq("id", id)
      .eq("umkm_id", akun.id)
      .maybeSingle(),
    getToko(),
  ]);
  if (!p) notFound();

  const prod = p.produk_id
    ? (await db.from("produk").select("batas_po, sisa_slot, slot_total").eq("id", p.produk_id).maybeSingle()).data
    : null;
  const kuotaGagal = isKuotaGagal(prod, p.status_dp);

  if (!kuotaGagal && !p.refund_lunas) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <UmkmNav />
        <Link href="/umkm" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Dashboard UMKM</span>
        </Link>
        <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-700">
          Dokumen refund hanya terbit untuk pesanan <strong>DP sukses</strong> yang kuota PO-nya tidak terpenuhi hingga batas waktu berakhir.
        </div>
      </div>
    );
  }

  const noRefund = `REF-${p.kode_invoice.replace(/^INV-/, "")}`;

  return (
    <div className="mx-auto max-w-xl space-y-5 print:mx-0 print:max-w-none print:space-y-0">
      <UmkmNav />

      <div className="print:hidden">
        <Link href="/umkm" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Pesanan Saya</span>
        </Link>
      </div>

      <article className="bill-print-area space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 print:space-y-3">
        <header className="flex flex-wrap items-start justify-between gap-2 border-b border-gray-200 pb-3 print:pb-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-700">Dokumen Refund DP 100%</p>
            <h1 className="mt-0.5 text-xl font-bold text-gray-900">{toko.nama}</h1>
            <p className="text-xs text-gray-500">Bukti Pengembalian Dana DP Pre-Order</p>
          </div>
          <div className="text-left sm:text-right print:text-right">
            <p className="font-mono text-sm font-bold text-gray-900">{noRefund}</p>
            <span className={`mt-1 inline-block rounded-md border px-2.5 py-0.5 text-xs font-bold ${
              p.refund_lunas
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}>
              {p.refund_lunas ? "REFUND DP SELESAI" : "MENUNGGU PROSES REFUND"}
            </span>
          </div>
        </header>

        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 print:p-2">
          <p className="font-semibold">Alasan Refund</p>
          <p className="mt-0.5 leading-relaxed">
            Kuota PO tidak terpenuhi sampai batas waktu berakhir
            {prod?.batas_po ? ` (${new Date(prod.batas_po).toLocaleString("id-ID")} WIB)` : ""}.
            {prod ? ` Sisa slot tidak terisi: ${prod.sisa_slot}/${prod.slot_total}.` : ""} Slot dilepas otomatis dan DP dikembalikan 100% tanpa potongan.
          </p>
        </div>

        <dl className="divide-y divide-gray-200 text-xs sm:text-sm print:text-xs">
          <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
            <dt className="text-gray-500">No. Invoice Awal</dt>
            <dd className="font-mono font-semibold text-gray-900">{p.kode_invoice}</dd>
          </div>
          <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
            <dt className="text-gray-500">Nama UMKM</dt>
            <dd className="font-medium text-gray-900">{akun.nama_umkm}</dd>
          </div>
          <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
            <dt className="text-gray-500">Produk</dt>
            <dd className="font-medium text-gray-900">{p.nama_produk}{p.varian ? ` (${p.varian})` : ""} × {p.jumlah} slot</dd>
          </div>
          <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
            <dt className="text-gray-500">Metode Bayar Awal</dt>
            <dd className="text-gray-800">{METODE.find((m) => m.id === p.metode)?.label ?? "-"}</dd>
          </div>
          <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
            <dt className="text-gray-500">Tagihan COD</dt>
            <dd className="font-mono font-semibold text-gray-900">Rp 0 (Dibatalkan)</dd>
          </div>
        </dl>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm print:p-2.5">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-gray-900">Nominal Refund DP (100%)</span>
            <span className="font-mono text-base font-bold tabular-nums text-emerald-700">{rupiah(p.dp_nominal)}</span>
          </div>
          <p className="mt-1 text-xs text-gray-700">
            {p.refund_lunas
              ? `Pengembalian dana telah diproses pada ${p.refund_at ? new Date(p.refund_at).toLocaleString("id-ID") : "-"}${p.refund_catatan ? ` (${p.refund_catatan})` : ""}.`
              : "Tunjukkan atau cetak dokumen ini ke koordinator Kulakno untuk pencairan refund DP 100%."}
          </p>
        </div>
      </article>

      <div className="flex flex-wrap gap-2 print:hidden">
        <PrintButton />
        <Link href="/umkm" className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">
          Pesanan saya
        </Link>
      </div>
    </div>
  );
}
