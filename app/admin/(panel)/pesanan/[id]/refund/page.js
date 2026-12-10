import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getToko } from "@/lib/pengaturan";
import { rupiah, UUID_RE } from "@/lib/format";
import { isKuotaGagal, METODE } from "@/lib/po";
import Ikon from "@/components/Ikon";
import TombolCetak from "../surat-jalan/TombolCetak";

export const metadata = { title: "Dokumen Refund DP — Admin Kulakno" };
export const dynamic = "force-dynamic";

export default async function DokumenRefundAdmin({ params }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const db = supabaseAdmin();
  const [{ data: p }, toko] = await Promise.all([
    db.from("pesanan_po").select("*").eq("id", id).maybeSingle(),
    getToko(),
  ]);
  if (!p) notFound();

  const prod = p.produk_id
    ? (await db.from("produk").select("batas_po, sisa_slot, slot_total").eq("id", p.produk_id).maybeSingle()).data
    : null;
  const kuotaGagal = isKuotaGagal(prod, p.status_dp);

  if (!kuotaGagal && !p.refund_lunas) {
    return (
      <div className="max-w-xl space-y-4">
        <Link href="/admin/pesanan" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Pesanan PO</span>
        </Link>
        <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-700">
          Dokumen refund hanya tersedia untuk pesanan <strong>DP sukses</strong> yang kuota PO-nya tidak terpenuhi hingga batas waktu berakhir.
        </div>
      </div>
    );
  }

  let umkm = null;
  const { data: u1, error: errU } = await db
    .from("umkm_akun")
    .select("nama_umkm, nama_pemilik, kontak, email, alamat")
    .eq("id", p.umkm_id)
    .maybeSingle();
  if (errU && errU.code === "42703") {
    const { data: u2 } = await db
      .from("umkm_akun")
      .select("nama_umkm, nama_pemilik, kontak, email")
      .eq("id", p.umkm_id)
      .maybeSingle();
    umkm = u2;
  } else {
    umkm = u1;
  }

  const noRefund = `REF-${p.kode_invoice.replace(/^INV-/, "")}`;

  return (
    <div className="max-w-2xl space-y-4 print:max-w-none print:space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link href="/admin/pesanan?status=refund" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Daftar Refund</span>
        </Link>
        <TombolCetak />
      </div>

      <article className="bill-print-area space-y-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 print:space-y-4 print:p-2">
        <header className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between print:flex-row print:pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-700">Dokumen Refund DP 100%</p>
            <h1 className="mt-0.5 text-xl font-bold text-gray-900">{toko.nama}</h1>
            <p className="mt-0.5 text-xs text-gray-600">{toko.alamat} · WA CS: {toko.wa}</p>
          </div>
          <div className="space-y-1 text-left sm:text-right print:text-right">
            <p className="font-mono text-sm font-bold text-gray-900">{noRefund}</p>
            <p className="font-mono text-xs text-gray-500">Invoice: {p.kode_invoice}</p>
            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              p.refund_lunas
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}>
              {p.refund_lunas ? "REFUND DP SELESAI" : "MENUNGGU PENCAIRAN REFUND"}
            </span>
          </div>
        </header>

        <section className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 sm:text-sm print:p-3">
          <p className="font-semibold">Alasan Pembatalan &amp; Refund Otomatis</p>
          <p className="mt-1 leading-relaxed">
            Kuota pre-order tidak terpenuhi sampai batas waktu berakhir
            {prod?.batas_po ? ` (${new Date(prod.batas_po).toLocaleString("id-ID")} WIB)` : ""}.
            {prod ? ` Sisa slot tidak terisi: ${prod.sisa_slot} dari ${prod.slot_total} slot.` : ""} Slot dilepas otomatis dan dana DP dikembalikan 100% tanpa potongan.
          </p>
        </section>

        <dl className="divide-y divide-gray-200 text-xs sm:text-sm print:text-xs">
          <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
            <dt className="text-gray-500">Nama UMKM</dt>
            <dd className="font-semibold text-gray-900">{umkm?.nama_umkm || p.nama_umkm}</dd>
          </div>
          {umkm?.nama_pemilik && (
            <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
              <dt className="text-gray-500">Pemilik</dt>
              <dd className="text-gray-800">{umkm.nama_pemilik}</dd>
            </div>
          )}
          {umkm?.kontak && (
            <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
              <dt className="text-gray-500">No. WhatsApp / HP</dt>
              <dd className="font-mono text-gray-900">{umkm.kontak}</dd>
            </div>
          )}
          <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between print:flex-row print:justify-between">
            <dt className="text-gray-500">Produk PO</dt>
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

        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm print:p-3">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-gray-900">Nominal Refund DP (100%)</span>
            <span className="font-mono text-lg font-bold tabular-nums text-emerald-700">{rupiah(p.dp_nominal)}</span>
          </div>
          <p className="mt-1.5 text-xs text-gray-700">
            {p.refund_lunas
              ? `Dicatat selesai pada ${p.refund_at ? new Date(p.refund_at).toLocaleString("id-ID") : "-"}${p.refund_catatan ? ` · Catatan: ${p.refund_catatan}` : ""}.`
              : "Dana DP dikembalikan 100% kepada UMKM melalui koordinator Kulakno."}
          </p>
        </section>

        <footer className="grid grid-cols-2 gap-4 pt-3 text-center text-xs text-gray-600 print:pt-4">
          <div className="space-y-12 rounded-lg border border-gray-200 p-3">
            <p className="font-medium text-gray-800">Koordinator Pengembali Dana</p>
            <p className="border-t border-gray-200 pt-1">{toko.nama}</p>
          </div>
          <div className="space-y-12 rounded-lg border border-gray-200 p-3">
            <p className="font-medium text-gray-800">Penerima Refund (UMKM)</p>
            <p className="border-t border-gray-200 pt-1">{umkm?.nama_umkm || p.nama_umkm}</p>
          </div>
        </footer>
      </article>
    </div>
  );
}
