import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal, METODE_SUPPLIER } from "@/lib/po";
import Ikon from "@/components/Ikon";
import KonfirmasiTokenForm from "./KonfirmasiTokenForm";

export const metadata = { title: "Pembayaran PO — Portal Supplier Kulakno" };
export const dynamic = "force-dynamic";

const LABEL_METODE = Object.fromEntries(METODE_SUPPLIER.map((m) => [m.id, m.label]));

export default async function SupplierPembayaran() {
  const { akun } = await requireSupplier("/supplier/pembayaran");
  const db = supabaseAdmin();

  const [{ data: poList, error: poErr }, { data: myProducts }] = await Promise.all([
    db
      .from("po_supplier")
      .select("id, kode_po, produk_id, nama_produk, total_slot, nominal_po, metode_bayar, status, token_konfirmasi, dibayar_at, selesai_at, catatan, created_at")
      .eq("supplier_id", akun.id)
      .order("created_at", { ascending: false })
      .limit(100),
    db
      .from("produk")
      .select("id, batas_po, sisa_slot, slot_total")
      .eq("supplier_id", akun.id),
  ]);

  const skemaBelumAda = poErr && (poErr.code === "42P01" || poErr.code === "42703");
  const daftarPo = poList ?? [];

  const produkList = myProducts ?? [];
  const produkIds = produkList.map((p) => p.id);
  const produkById = Object.fromEntries(produkList.map((p) => [p.id, p]));

  let orders = [];
  if (produkIds.length > 0) {
    const { data } = await db
      .from("pesanan_po")
      .select(
        "id, kode_invoice, nama_umkm, produk_id, nama_produk, jumlah, total, dp_nominal, sisa_cod, status_dp, status_kirim, cod_lunas, refund_lunas, created_at",
      )
      .in("produk_id", produkIds)
      .eq("status_dp", "sukses")
      .order("created_at", { ascending: false })
      .limit(150);
    orders = data ?? [];
  }

  const sekarang = new Date();
  const rows = orders.map((o) => {
    const prod = o.produk_id ? produkById[o.produk_id] : null;
    const kuotaGagal = isKuotaGagal(prod, o.status_dp, sekarang);
    return { ...o, kuotaGagal };
  });

  const aktifRows = rows.filter((r) => !r.kuotaGagal);
  const totalPoDibayar = daftarPo
    .filter((p) => p.status === "dibayar")
    .reduce((s, p) => s + Number(p.nominal_po || 0), 0);
  const totalPoSelesai = daftarPo
    .filter((p) => p.status === "selesai")
    .reduce((s, p) => s + Number(p.nominal_po || 0), 0);
  const totalOrderAktif = aktifRows.reduce((s, r) => s + Number(r.total || 0), 0);

  const ringkasan = [
    { label: "Total PO UMKM aktif", nilai: rupiah(totalOrderAktif), ket: `${aktifRows.length} pesanan`, ikon: "struk" },
    { label: "Perlu konfirmasi token", nilai: rupiah(totalPoDibayar), ket: `${daftarPo.filter((p) => p.status === "dibayar").length} PO dibayar admin`, ikon: "kunci" },
    { label: "Pembayaran PO selesai", nilai: rupiah(totalPoSelesai), ket: `${daftarPo.filter((p) => p.status === "selesai").length} PO terkonfirmasi`, ikon: "centang" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-emerald-700">Pembayaran sederhana pakai token</p>
        <h1 className="mt-0.5 font-display text-2xl font-bold text-gray-900">Pembayaran PO Supplier</h1>
      </div>

      {skemaBelumAda && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          Skema pembayaran PO Admin–Supplier belum aktif. Jalankan <code>supabase/13-po-supplier.sql</code> di Supabase SQL Editor.
        </div>
      )}

      <section aria-label="Ringkasan pembayaran" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-gray-500">{r.label}</p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Ikon nama={r.ikon} className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-mono text-xl font-bold tabular-nums text-gray-900">{r.nilai}</p>
            <p className="mt-0.5 text-xs text-gray-500">{r.ket}</p>
          </div>
        ))}
      </section>

      {/* PO & Token dari Admin */}
      <section aria-label="Pembayaran PO dari Admin" className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Tagihan PO dari Admin Kulakno</h2>
          <p className="text-xs text-gray-500">
            Setelah Admin membayar PO, masukkan token dari Admin untuk mengonfirmasi dana diterima.
          </p>
        </div>

        {daftarPo.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            Belum ada pembayaran PO dari Admin untuk produk Anda.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {daftarPo.map((po) => (
              <article key={po.id} className="space-y-2.5 rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-gray-500">{po.kode_po}</p>
                    <h3 className="mt-0.5 text-sm font-semibold text-gray-900">{po.nama_produk}</h3>
                    <p className="mt-0.5 text-xs text-gray-600">
                      {po.total_slot} slot · {LABEL_METODE[po.metode_bayar] ?? po.metode_bayar}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      po.status === "selesai"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : po.status === "batal"
                          ? "border-red-200 bg-red-50 text-red-700"
                          : "border-gray-200 bg-gray-50 text-gray-800"
                    }`}
                  >
                    {po.status === "selesai" ? "Selesai" : po.status === "batal" ? "Dibatalkan" : "Dibayar Admin"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs">
                  <span className="text-gray-500">Nominal Pembayaran</span>
                  <span className="font-mono text-sm font-bold tabular-nums text-emerald-700">
                    {rupiah(po.nominal_po)}
                  </span>
                </div>

                {po.catatan && <p className="text-xs text-gray-600">Catatan Admin: {po.catatan}</p>}

                {po.status === "dibayar" && (
                  <KonfirmasiTokenForm
                    id={po.id}
                    simulasiToken={po.token_konfirmasi ?? null}
                  />
                )}

                {po.status === "selesai" && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <Ikon nama="centang" className="h-3.5 w-3.5" />
                    <span>
                      Terkonfirmasi selesai{" "}
                      {po.selesai_at ? new Date(po.selesai_at).toLocaleDateString("id-ID") : ""}
                    </span>
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Ringkasan pesanan masuk */}
      <section aria-label="Rincian pesanan UMKM" className="space-y-3">
        <h2 className="text-base font-semibold text-gray-900">Rincian Pesanan UMKM (DP Sukses)</h2>

        <div className="space-y-2.5 md:hidden">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{r.nama_produk}</p>
                <p className="text-gray-600">
                  {r.nama_umkm} · {r.jumlah} slot · <span className="font-mono">{r.kode_invoice}</span>
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono font-semibold tabular-nums text-gray-900">{rupiah(r.total)}</p>
                <p className="text-[11px] text-emerald-700">
                  {r.kuotaGagal ? (r.refund_lunas ? "Refund Lunas" : "Refund") : "Valid"}
                </p>
              </div>
            </div>
          ))}
          {rows.length === 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
              Belum ada pesanan DP sukses.
            </div>
          )}
        </div>

        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Produk &amp; UMKM</th>
                <th className="px-4 py-3">Slot</th>
                <th className="px-4 py-3 text-right">Nilai PO</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{r.kode_invoice}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{r.nama_produk}</p>
                    <p className="text-xs text-gray-500">{r.nama_umkm}</p>
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-gray-700">{r.jumlah}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-gray-900">
                    {rupiah(r.total)}
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {r.kuotaGagal ? (
                      <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 font-medium text-red-700">
                        {r.refund_lunas ? "Refund Lunas" : "Kuota Gagal"}
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                        PO Valid
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500">
                    Belum ada pesanan DP sukses.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
