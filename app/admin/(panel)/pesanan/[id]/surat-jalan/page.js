import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getToko } from "@/lib/pengaturan";
import { rupiah, UUID_RE } from "@/lib/format";
import { buatKodeKonfirmasi, isKuotaGagal, STATUS_KIRIM_LABEL } from "@/lib/po";
import Ikon from "@/components/Ikon";
import QrBarcode from "@/components/QrBarcode";
import TombolCetak from "./TombolCetak";

export const metadata = { title: "Surat Jalan & Bon Sisa COD — Admin Kulakno" };
export const dynamic = "force-dynamic";

export default async function SuratJalan({ params }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const db = supabaseAdmin();
  const [{ data: p }, toko, h] = await Promise.all([
    db.from("pesanan_po").select("*").eq("id", id).maybeSingle(),
    getToko(),
    headers(),
  ]);
  if (!p) notFound();

  const prod = p.produk_id
    ? (await db.from("produk").select("supplier, batas_po, sisa_slot").eq("id", p.produk_id).maybeSingle()).data
    : null;
  const kuotaGagal = isKuotaGagal(prod, p.status_dp);
  const statusKirimKey = p.status_kirim ?? "menunggu";
  const posisiKirim = statusKirimKey === "dikirim" || statusKirimKey === "diterima";

  if (p.status_dp !== "sukses" || kuotaGagal || !posisiKirim) {
    let alasan = "Surat jalan dan bon sisa COD hanya dapat dicetak setelah status pengiriman diubah ke Dikirim.";
    if (p.status_dp !== "sukses") {
      alasan = "Surat jalan dan bon sisa COD hanya berlaku untuk pesanan berstatus DP sukses.";
    } else if (kuotaGagal) {
      alasan = "PO ini gagal memenuhi kuota sampai batas waktu berakhir. Sesuai SOP anti-fraud, pesanan tidak dapat dikirim dan harus menggunakan Dokumen Refund.";
    }

    return (
      <div className="max-w-xl space-y-4">
        <Link href="/admin/pesanan" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Pesanan PO</span>
        </Link>
        <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p className="font-semibold">SOP Cetak Surat Jalan &amp; Bon Sisa</p>
          <p className="leading-relaxed">{alasan}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link href="/admin/pesanan" className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50">
              Atur Status di Pesanan PO
            </Link>
            {kuotaGagal && (
              <Link href={`/admin/pesanan/${p.id}/refund`} className="inline-flex min-h-9 items-center rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                Buka Dokumen Refund
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  let kodeKonfirmasi = p.kode_konfirmasi;
  if (!kodeKonfirmasi) {
    kodeKonfirmasi = buatKodeKonfirmasi();
    await db.from("pesanan_po").update({ kode_konfirmasi: kodeKonfirmasi }).eq("id", p.id);
  }

  let umkm = null;
  const { data: u1, error: errU } = await db
    .from("umkm_akun")
    .select("nama_umkm, nama_pemilik, kontak, email, alamat, maps_url")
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

  const host = h.get("x-forwarded-host") || h.get("host") || "";
  const proto = h.get("x-forwarded-proto") || "https";
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || (host ? `${proto}://${host}` : "")).replace(/\/$/, "");
  const scanUrl = `${baseUrl}/umkm/konfirmasi/${p.id}?kode=${encodeURIComponent(kodeKonfirmasi)}`;

  const supplier = p.supplier || prod?.supplier || "-";
  const noSurat = `SJ-${p.kode_invoice.replace(/^INV-/, "")}`;
  const statusKirim = STATUS_KIRIM_LABEL[statusKirimKey] ?? "Dikirim";
  const mapsValid = umkm?.maps_url && /^https:\/\//i.test(umkm.maps_url);

  return (
    <div className="max-w-2xl space-y-4 print:max-w-none print:space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link href="/admin/pesanan" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Pesanan PO</span>
        </Link>
        <TombolCetak />
      </div>

      <article className="bill-print-area space-y-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 print:space-y-3 print:p-2">
        {/* Kop Surat Jalan & Bon Sisa */}
        <header className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between print:flex-row print:pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Surat Jalan &amp; Bon Sisa COD</p>
            <h1 className="mt-0.5 text-xl font-bold text-gray-900">{toko.nama}</h1>
            <p className="mt-0.5 text-xs text-gray-600">{toko.alamat} · WA CS: {toko.wa}</p>
          </div>
          <div className="space-y-1 text-left sm:text-right print:text-right">
            <p className="font-mono text-sm font-bold text-gray-900">{noSurat}</p>
            <p className="font-mono text-xs text-gray-500">Ref: {p.kode_invoice}</p>
            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              p.cod_lunas
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-gray-200 bg-gray-50 text-gray-800"
            }`}>
              {p.cod_lunas ? "Selesai · Diterima & Lunas COD" : `${statusKirim} · Menunggu Scan UMKM`}
            </span>
          </div>
        </header>

        {/* Barcode & QR Code Verifikasi Akun UMKM */}
        <QrBarcode
          qrValue={scanUrl}
          kode={kodeKonfirmasi}
          label={`Scan QR Code atau masukkan kode ini di akun ${umkm?.nama_umkm || p.nama_umkm} untuk konfirmasi barang diterima & simulasi pelunasan COD.`}
        />

        {/* Data Penerima / Tujuan Pengiriman */}
        <section className="rounded-lg border border-gray-200 bg-gray-50 p-3.5 text-sm print:p-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Tujuan Pengiriman (UMKM)</h2>
          <dl className="mt-2 space-y-1 text-xs sm:text-sm">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4 print:flex-row print:justify-between">
              <dt className="text-gray-500">Nama Usaha</dt>
              <dd className="font-semibold text-gray-900 sm:text-right">{umkm?.nama_umkm || p.nama_umkm}</dd>
            </div>
            {umkm?.nama_pemilik && (
              <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4 print:flex-row print:justify-between">
                <dt className="text-gray-500">Penerima / Pemilik</dt>
                <dd className="text-gray-800 sm:text-right">{umkm.nama_pemilik}</dd>
              </div>
            )}
            {umkm?.kontak && (
              <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4 print:flex-row print:justify-between">
                <dt className="text-gray-500">No. WhatsApp / HP</dt>
                <dd className="font-mono text-gray-900 sm:text-right">{umkm.kontak}</dd>
              </div>
            )}
            <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4 print:flex-row print:justify-between">
              <dt className="shrink-0 text-gray-500">Alamat Pengiriman</dt>
              <dd className="text-gray-900 sm:max-w-sm sm:text-right">
                {umkm?.alamat || "Alamat belum dilengkapi di profil UMKM."}
              </dd>
            </div>
            {mapsValid && (
              <div className="flex flex-col gap-0.5 pt-1 sm:flex-row sm:justify-between sm:gap-4 print:hidden">
                <dt className="text-gray-500">Titik Google Maps</dt>
                <dd className="sm:text-right">
                  <a href={umkm.maps_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline">
                    <Ikon nama="pin" className="h-3.5 w-3.5" />
                    <span>Buka Google Maps</span>
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* Rincian Barang */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Rincian Barang</h2>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
                <tr>
                  <th className="px-3 py-2">Nama Barang / Kemasan</th>
                  <th className="px-3 py-2">Sumber / Supplier</th>
                  <th className="px-3 py-2 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-3 py-2.5 font-medium text-gray-900">
                    {p.nama_produk}{p.varian ? ` (${p.varian})` : ""}
                  </td>
                  <td className="px-3 py-2.5 text-gray-700">{supplier}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums text-gray-900">
                    {p.jumlah} slot
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Bon Sisa Pembayaran COD */}
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm print:p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Bon Sisa Pembayaran (COD)</h2>
            {p.cod_lunas && (
              <span className="rounded bg-white px-2 py-0.5 text-xs font-bold text-emerald-700">
                LUNAS COD
              </span>
            )}
          </div>
          <dl className="mt-2.5 space-y-1.5 text-xs sm:text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-gray-700">Total Harga PO</dt>
              <dd className="font-mono tabular-nums text-gray-900">{rupiah(p.total)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-700">DP Sudah Dibayar ({p.dp_persen}%)</dt>
              <dd className="font-mono tabular-nums text-emerald-700">- {rupiah(p.dp_nominal)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-emerald-200 pt-2 text-base font-bold">
              <dt className="text-gray-900">{p.cod_lunas ? "Sisa Tagihan (Sudah Lunas)" : "Sisa Tagihan COD"}</dt>
              <dd className="font-mono tabular-nums text-emerald-700">{rupiah(p.sisa_cod)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-gray-700">
            {p.cod_lunas
              ? `Dikonfirmasi diterima & lunas COD pada ${p.cod_lunas_at ? new Date(p.cod_lunas_at).toLocaleString("id-ID") : "-"}.`
              : `${p.catatan_cod} Pelunasan diverifikasi oleh akun UMKM melalui scan barcode surat jalan.`}
          </p>
        </section>

        {/* Kolom Serah Terima */}
        <footer className="grid grid-cols-2 gap-4 pt-2 text-center text-xs text-gray-600 print:pt-3">
          <div className="space-y-10 rounded-lg border border-gray-200 p-3">
            <p className="font-medium text-gray-800">Pengirim / Koordinator</p>
            <p className="border-t border-gray-200 pt-1">{toko.nama}</p>
          </div>
          <div className="space-y-10 rounded-lg border border-gray-200 p-3">
            <p className="font-medium text-gray-800">Penerima Barang &amp; Pelunasan COD</p>
            <p className="border-t border-gray-200 pt-1">{umkm?.nama_umkm || p.nama_umkm}</p>
          </div>
        </footer>
      </article>

      <div className="flex flex-wrap gap-2 print:hidden">
        <TombolCetak />
        <Link href="/admin/pesanan" className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">
          Kembali
        </Link>
      </div>
    </div>
  );
}
