import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal, STATUS_LABEL } from "@/lib/po";
import Ikon from "@/components/Ikon";
import StatusKirimForm from "./StatusKirimForm";
import RefundAdminForm from "./RefundAdminForm";

export const metadata = { title: "Pesanan PO — Admin Kulakno" };
export const dynamic = "force-dynamic";
const FILTER = ["sukses", "refund", "menunggu", "gagal", "batal", "semua"];

function badgeStatus(status, kuotaGagal) {
  if (kuotaGagal) return "bg-red-50 text-red-700 border-red-200";
  if (status === "sukses") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (status === "gagal" || status === "batal") return "bg-red-50 text-red-700 border-red-200";
  return "bg-gray-50 text-gray-700 border-gray-200";
}

// US-54: rekap pesanan PO masuk; DP sukses langsung muncul. Pelunasan COD terjadi di luar aplikasi.
export default async function Pesanan({ searchParams }) {
  const sp = await searchParams;
  const f = FILTER.includes(sp.status) ? sp.status : "sukses";
  const db = supabaseAdmin();
  let q = db
    .from("pesanan_po")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (f === "refund") q = q.eq("status_dp", "sukses");
  else if (f !== "semua") q = q.eq("status_dp", f);
  const { data } = await q;

  const rawRows = data ?? [];
  const produkIds = [...new Set(rawRows.map((p) => p.produk_id).filter(Boolean))];
  const umkmIds = [...new Set(rawRows.map((p) => p.umkm_id).filter(Boolean))];

  let produkById = {};
  if (produkIds.length > 0) {
    const { data: produkList } = await db
      .from("produk")
      .select("id, supplier, batas_po, sisa_slot, slot_total")
      .in("id", produkIds);

    produkById = Object.fromEntries((produkList ?? []).map((pr) => [pr.id, pr]));
  }

  let umkmById = {};
  if (umkmIds.length > 0) {
    const { data: umkmList, error: umkmErr } = await db
      .from("umkm_akun")
      .select("id, alamat, maps_url")
      .in("id", umkmIds);
    if (!umkmErr && umkmList) {
      umkmById = Object.fromEntries(umkmList.map((u) => [u.id, u]));
    }
  }

  const sekarang = new Date();
  const rowsEnriched = rawRows.map((p) => {
    const prod = p.produk_id ? produkById[p.produk_id] : null;
    const kuotaGagal = isKuotaGagal(prod, p.status_dp, sekarang);
    return { ...p, prod, kuotaGagal };
  });
  const rows = f === "refund" ? rowsEnriched.filter((p) => p.kuotaGagal) : rowsEnriched;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-700">Rekap buying group</p>
          <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Pesanan PO Masuk</h1>
        </div>
        <a
          href="/admin/ekspor"
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 sm:justify-start"
        >
          <Ikon nama="unduh" className="h-4 w-4" />
          <span>Ekspor CSV</span>
        </a>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
        {FILTER.map((x) => (
          <Link
            key={x}
            href={`/admin/pesanan?status=${x}`}
            className={`inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              f === x
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {x === "semua" ? "Semua" : x === "refund" ? "Perlu Refund" : STATUS_LABEL[x]}
          </Link>
        ))}
      </div>

      <p className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
        <strong className="text-gray-900">SOP Anti-Fraud Pengiriman:</strong> Setelah status diubah ke <strong className="text-gray-900">Dikirim</strong>, posisi admin terkunci menunggu konfirmasi &amp; pelunasan UMKM lewat <strong className="text-gray-900">Barcode Surat Jalan</strong>. Status otomatis menjadi <strong className="text-gray-900">Selesai</strong> setelah akun UMKM yang sesuai melunasi COD.
      </p>

      {/* Tampilan kartu untuk mobile */}
      <div className="space-y-3 md:hidden">
        {rows.map((p) => {
          const namaSupplier = p.supplier || p.prod?.supplier || "-";
          const infoUmkm = umkmById[p.umkm_id];
          return (
            <article key={p.id} className="space-y-3 rounded-xl border border-gray-200 bg-white p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-gray-900">{p.nama_umkm}</h2>
                  <p className="font-mono text-xs text-gray-500">{p.kode_invoice}</p>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStatus(p.status_dp, p.kuotaGagal)}`}>
                  {p.kuotaGagal ? "Kuota Gagal" : STATUS_LABEL[p.status_dp]}
                </span>
              </div>

              <div className="space-y-1 text-sm">
                <p className="font-medium text-gray-900">
                  {p.nama_produk}{p.varian && <span className="text-gray-600"> ({p.varian})</span>}
                </p>
                <p className="text-xs text-gray-600">
                  Jumlah: <span className="font-mono font-semibold text-gray-900">{p.jumlah}</span> · Supplier: {namaSupplier}
                </p>
                {infoUmkm?.alamat && (
                  <p className="text-xs text-gray-600">
                    Alamat: {infoUmkm.alamat}{" "}
                    {infoUmkm.maps_url && /^https:\/\//i.test(infoUmkm.maps_url) && (
                      <a href={infoUmkm.maps_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 hover:underline">
                        (Maps)
                      </a>
                    )}
                  </p>
                )}
              </div>

              <dl className="grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2.5 text-xs">
                <div>
                  <dt className="text-gray-500">Total</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">{rupiah(p.total)}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">DP</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-emerald-700">{rupiah(p.dp_nominal)}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Sisa COD</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">
                    {p.kuotaGagal ? "Batal" : rupiah(p.sisa_cod)}
                  </dd>
                </div>
              </dl>

              {p.status_dp === "sukses" && (
                <div className="border-t border-gray-200 pt-2.5">
                  {p.kuotaGagal ? (
                    <RefundAdminForm
                      id={p.id}
                      refundLunas={Boolean(p.refund_lunas)}
                      refundCatatan={p.refund_catatan ?? ""}
                    />
                  ) : (
                    <>
                      <p className="mb-1.5 text-xs font-medium text-gray-700">Status Pengiriman &amp; Dokumen</p>
                      <StatusKirimForm
                        id={p.id}
                        statusAwal={p.status_kirim ?? "menunggu"}
                        codLunas={Boolean(p.cod_lunas)}
                        kodeKonfirmasi={p.kode_konfirmasi ?? null}
                        alamatLengkap={Boolean(infoUmkm?.alamat)}
                      />
                    </>
                  )}
                </div>
              )}

              <p className="text-xs text-gray-500">{new Date(p.created_at).toLocaleString("id-ID")}</p>
            </article>
          );
        })}
        {rows.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            Belum ada pesanan pada filter ini.
          </div>
        )}
      </div>

      {/* Tampilan tabel 4 kolom yang rapi tanpa terpotong di desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3">UMKM &amp; Alamat</th>
              <th className="px-3 py-3">Pesanan</th>
              <th className="px-3 py-3">Pembayaran</th>
              <th className="px-4 py-3">Pengiriman / Refund</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rows.map((p) => {
              const namaSupplier = p.supplier || p.prod?.supplier || "-";
              const infoUmkm = umkmById[p.umkm_id];
              return (
                <tr key={p.id} className="align-top transition-colors hover:bg-gray-50">
                  <td className="max-w-60 px-4 py-3">
                    <p className="font-semibold text-gray-900">{p.nama_umkm}</p>
                    <p className="font-mono text-xs text-gray-500">{p.umkm_id.slice(0, 8)}…</p>
                    {infoUmkm?.alamat ? (
                      <div className="mt-1.5 text-xs text-gray-600">
                        <p className="line-clamp-2" title={infoUmkm.alamat}>{infoUmkm.alamat}</p>
                        {infoUmkm.maps_url && /^https:\/\//i.test(infoUmkm.maps_url) && (
                          <a href={infoUmkm.maps_url} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline">
                            <Ikon nama="pin" className="h-3 w-3" />
                            <span>Google Maps</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-gray-400">Alamat belum diisi</p>
                    )}
                  </td>

                  <td className="px-3 py-3">
                    <p className="font-medium text-gray-900">
                      {p.nama_produk}{p.varian && <span className="text-gray-600"> ({p.varian})</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-600">
                      <span className="font-mono font-semibold text-gray-900">{p.jumlah} slot</span> · {namaSupplier}
                    </p>
                    <p className="mt-1 font-mono text-xs text-gray-500">{p.kode_invoice}</p>
                    <p className="text-[11px] text-gray-500">{new Date(p.created_at).toLocaleString("id-ID")}</p>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    <p className="font-mono font-semibold tabular-nums text-gray-900">{rupiah(p.total)}</p>
                    <p className="font-mono text-xs tabular-nums text-emerald-700">DP {rupiah(p.dp_nominal)}</p>
                    <p className="font-mono text-xs tabular-nums text-gray-700">
                      {p.kuotaGagal ? "COD dibatalkan" : `Sisa COD ${rupiah(p.sisa_cod)}`}
                    </p>
                    <span className={`mt-1.5 inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeStatus(p.status_dp, p.kuotaGagal)}`}>
                      {p.kuotaGagal ? "Kuota Gagal" : STATUS_LABEL[p.status_dp]}
                    </span>
                  </td>

                  <td className="min-w-60 px-4 py-3">
                    {p.status_dp === "sukses" ? (
                      p.kuotaGagal ? (
                        <RefundAdminForm
                          id={p.id}
                          refundLunas={Boolean(p.refund_lunas)}
                          refundCatatan={p.refund_catatan ?? ""}
                        />
                      ) : (
                        <StatusKirimForm
                          id={p.id}
                          statusAwal={p.status_kirim ?? "menunggu"}
                          codLunas={Boolean(p.cod_lunas)}
                          kodeKonfirmasi={p.kode_konfirmasi ?? null}
                          alamatLengkap={Boolean(infoUmkm?.alamat)}
                        />
                      )
                    ) : (
                      <span className="text-xs text-gray-400">Menunggu DP sukses</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500">Belum ada pesanan pada filter ini.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
