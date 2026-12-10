import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah, UUID_RE } from "@/lib/format";
import { isKuotaGagal, METODE_LUNAS } from "@/lib/po";
import Ikon from "@/components/Ikon";
import UmkmNav from "../../UmkmNav";
import FormKonfirmasiCod from "./FormKonfirmasiCod";

export const metadata = { title: "Konfirmasi Terima & Pelunasan COD — Kulakno" };
export const dynamic = "force-dynamic";

export default async function KonfirmasiCod({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const kodeParam = typeof sp.kode === "string" ? sp.kode.trim().toUpperCase() : "";

  const { akun } = await requireUmkm(
    `/umkm/konfirmasi/${id}${kodeParam ? `?kode=${encodeURIComponent(kodeParam)}` : ""}`
  );
  if (!UUID_RE.test(id)) notFound();

  const db = supabaseAdmin();
  const { data: p } = await db
    .from("pesanan_po")
    .select("*")
    .eq("id", id)
    .eq("umkm_id", akun.id)
    .maybeSingle();

  if (!p) notFound();

  const prod = p.produk_id
    ? (await db.from("produk").select("batas_po, sisa_slot").eq("id", p.produk_id).maybeSingle()).data
    : null;
  const kuotaGagal = isKuotaGagal(prod, p.status_dp);

  const sudahSelesai = Boolean(p.cod_lunas || p.status_kirim === "diterima");
  const kodeAsli = String(p.kode_konfirmasi || "").trim().toUpperCase();
  const cocokPrefill = Boolean(kodeParam && kodeAsli && kodeParam === kodeAsli);
  const labelMetodeLunas = METODE_LUNAS.find((m) => m.id === p.metode_lunas)?.label;

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <UmkmNav />

      <div>
        <Link href="/umkm" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Dashboard UMKM</span>
        </Link>
        <p className="mt-2 rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-center text-xs font-semibold text-gray-800">
          SIMULASI PELUNASAN COD — verifikasi barcode surat jalan sesuai akun UMKM
        </p>
        <h1 className="mt-3 text-xl font-bold text-gray-900 sm:text-2xl">
          Konfirmasi Terima &amp; Lunas COD
        </h1>
      </div>

      {/* Ringkasan pesanan */}
      <dl className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <div className="flex flex-col gap-0.5 py-2 first:pt-0 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-gray-500">Akun UMKM</dt>
          <dd className="font-semibold text-gray-900 sm:text-right">{akun.nama_umkm}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-gray-500">Invoice</dt>
          <dd className="font-mono font-semibold text-gray-900 sm:text-right">{p.kode_invoice}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-gray-500">Pesanan</dt>
          <dd className="font-medium text-gray-900 sm:text-right">
            {p.nama_produk}{p.varian ? ` (${p.varian})` : ""} × {p.jumlah} slot
          </dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-gray-500">Total / DP ({p.dp_persen}%)</dt>
          <dd className="font-mono tabular-nums text-gray-700">
            {rupiah(p.total)} / {rupiah(p.dp_nominal)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 py-2 last:pb-0">
          <dt className="font-semibold text-gray-900">Sisa Tagihan COD</dt>
          <dd className="font-mono font-bold tabular-nums text-emerald-700">
            {sudahSelesai ? "LUNAS" : rupiah(p.sisa_cod)}
          </dd>
        </div>
      </dl>

      {sudahSelesai ? (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <div className="flex items-center gap-2 font-bold">
            <Ikon nama="centang" className="h-5 w-5 shrink-0" />
            <span>Selesai — Pesanan Diterima &amp; COD Lunas</span>
          </div>
          <p className="text-xs leading-relaxed text-gray-700">
            Pesanan ini telah dikonfirmasi diterima dan dilunasi
            {p.cod_lunas_at ? ` pada ${new Date(p.cod_lunas_at).toLocaleString("id-ID")} WIB` : ""}
            {labelMetodeLunas ? ` melalui ${labelMetodeLunas}` : ""}. Status di dashboard UMKM dan panel admin otomatis selesai.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/umkm/bill/${p.id}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Ikon nama="printer" className="h-3.5 w-3.5" />
              <span>Lihat Bill Lunas</span>
            </Link>
            <Link
              href="/umkm"
              className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50"
            >
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      ) : kuotaGagal ? (
        <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">PO Gagal Kuota — Masuk Alur Refund DP</p>
          <p className="text-xs leading-relaxed">
            Kuota PO tidak terpenuhi sampai batas waktu. Tidak ada pelunasan COD; Anda berhak atas pengembalian DP 100%.
          </p>
          <Link
            href={`/umkm/refund/${p.id}`}
            className="inline-flex min-h-9 items-center rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Buka Dokumen Refund
          </Link>
        </div>
      ) : p.status_dp !== "sukses" || p.status_kirim !== "dikirim" ? (
        <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700">
          Konfirmasi barcode &amp; pelunasan COD hanya tersedia ketika pesanan berstatus <strong>Dikirim</strong> oleh koordinator Kulakno.
        </div>
      ) : (
        <FormKonfirmasiCod
          id={p.id}
          namaUmkm={akun.nama_umkm}
          kodeInvoice={p.kode_invoice}
          sisaCod={p.sisa_cod}
          terverifikasiAwal={cocokPrefill}
          kodeAwal={cocokPrefill ? kodeParam : ""}
          pesanErrorAwal={
            kodeParam && !cocokPrefill
              ? "Kode barcode dari URL tidak cocok dengan Surat Jalan pesanan ini."
              : ""
          }
        />
      )}
    </div>
  );
}
