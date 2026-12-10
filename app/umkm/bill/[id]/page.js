import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah, UUID_RE } from "@/lib/format";
import { isKuotaGagal, METODE } from "@/lib/po";
import Ikon from "@/components/Ikon";
import UmkmNav from "../../UmkmNav";
import PrintButton from "../PrintButton";

export const metadata = { title: "Bill DP — Kulakno" };
export const dynamic = "force-dynamic";

// US-53: surat/bill DP — hanya milik UMKM yang login (K-11); semua teks di-escape React (K-06)
export default async function Bill({ params }) {
  const { id } = await params;
  const { akun } = await requireUmkm(`/umkm/bill/${id}`);
  if (!UUID_RE.test(id)) notFound();

  const { data: p } = await supabaseAdmin()
    .from("pesanan_po")
    .select("*")
    .eq("id", id)
    .eq("umkm_id", akun.id)
    .maybeSingle();

  if (!p) notFound();
  if (p.status_dp !== "sukses") redirect(`/umkm/bayar/${id}`);

  const prod = p.produk_id
    ? (await supabaseAdmin().from("produk").select("batas_po, sisa_slot").eq("id", p.produk_id).maybeSingle()).data
    : null;
  const kuotaGagal = isKuotaGagal(prod, p.status_dp);

  const baris = [
    ["No. Invoice (simulasi)", p.kode_invoice, true],
    [
      "Tanggal/waktu bayar",
      new Date(p.dibayar_at ?? p.created_at).toLocaleString("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
      }),
      false,
    ],
    ["ID UMKM", p.umkm_id, true],
    ["Nama UMKM", p.nama_umkm, false],
    ["Pesan apa", `${p.nama_produk}${p.varian ? ` (${p.varian})` : ""}`, false],
    ["Jumlah (slot)", p.jumlah, true],
    [`DP terbayar (${p.dp_persen}%)`, rupiah(p.dp_nominal), true],
    ["Sisa tagihan (COD)", rupiah(p.sisa_cod), true],
    ["Metode bayar", METODE.find((m) => m.id === p.metode)?.label ?? "-", false],
  ];

  return (
    <div className="mx-auto max-w-xl space-y-5 print:mx-0 print:max-w-none print:space-y-0">
      <UmkmNav />

      <div className="print:hidden">
        <Link href="/umkm" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Pesanan Saya</span>
        </Link>
      </div>

      {kuotaGagal && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 print:hidden">
          <span>Kuota PO tidak terpenuhi sampai batas waktu. Anda berhak atas refund DP 100%.</span>
          <Link href={`/umkm/refund/${p.id}`} className="inline-flex min-h-8 items-center rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-700">
            Buka Dokumen Refund
          </Link>
        </div>
      )}

      <article className="bill-print-area space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 print:space-y-2">
        <header className="flex flex-wrap items-start justify-between gap-2 border-b border-gray-200 pb-3 print:pb-2">
          <div>
            <h1 className="text-xl font-bold text-emerald-700">Kulakno</h1>
            <p className="text-sm text-gray-500">Surat / Bill DP Pre-Order</p>
          </div>
          <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
            {p.cod_lunas ? "DITERIMA & LUNAS COD" : "DP SUKSES (SIMULASI)"}
          </span>
        </header>

        <dl className="divide-y divide-gray-200 text-sm print:space-y-0.5 print:divide-y-0 print:text-xs">
          {baris.map(([k, v, mono]) => (
            <div key={k} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4 print:flex-row print:justify-between print:py-0.5">
              <dt className="shrink-0 text-gray-500">{k}</dt>
              <dd className={`break-all font-medium text-gray-900 sm:text-right print:text-right ${mono ? "font-mono tabular-nums" : ""}`}>
                {v}
              </dd>
            </div>
          ))}
        </dl>

        <p className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700 print:p-2 print:text-xs">
          {p.cod_lunas ? (
            <>
              <b className="text-gray-900">Status Pelunasan:</b> Barang telah diterima dan sisa {rupiah(p.sisa_cod)} telah dikonfirmasi{" "}
              <b className="text-emerald-700">LUNAS (COD)</b> oleh koordinator Kulakno.
            </>
          ) : (
            <>
              <b className="text-gray-900">Keterangan:</b> {p.catatan_cod} Sisa {rupiah(p.sisa_cod)} dibayar
              langsung kepada koordinator Kulakno saat COD —{" "}
              <u>tidak diproses di dalam aplikasi</u>. Slot Anda sudah terkunci.
            </>
          )}
        </p>
      </article>

      <div className="flex flex-wrap gap-2 print:hidden">
        <PrintButton />
        <Link href="/umkm" className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50">
          Pesanan saya
        </Link>
      </div>
    </div>
  );
}
