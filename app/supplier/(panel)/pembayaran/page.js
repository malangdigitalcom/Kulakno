import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal, METODE_SUPPLIER } from "@/lib/po";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Pembayaran PO — Portal Supplier Kulakno" };
export const dynamic = "force-dynamic";

const LABEL_METODE = Object.fromEntries(METODE_SUPPLIER.map((m) => [m.id, m.label]));

export default async function SupplierPembayaran() {
  const { akun } = await requireSupplier("/supplier/pembayaran");
  const db = supabaseAdmin();

  const [{ data: poList, error: poErr }, { data: myProducts }] = await Promise.all([
    db
      .from("po_supplier")
      .select("id, kode_po, produk_id, nama_produk, total_slot, nominal_po, metode_bayar, status, dibayar_at, selesai_at, created_at")
      .eq("supplier_id", akun.id)
      .neq("status", "batal")
      .order("created_at", { ascending: false })
      .limit(100),
    db
      .from("produk")
      .select("id, nama, batas_po, sisa_slot, slot_total")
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
        "id, kode_invoice, nama_umkm, produk_id, nama_produk, jumlah, total, status_dp, po_supplier_id, created_at",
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
    return { ...o, prod, kuotaGagal };
  });

  const aktifRows = rows.filter((r) => !r.kuotaGagal);
  const menungguBayar = aktifRows.filter((r) => !r.po_supplier_id);
  const totalMenunggu = menungguBayar.reduce((s, r) => s + Number(r.total || 0), 0);
  const totalLunas = daftarPo.reduce((s, p) => s + Number(p.nominal_po || 0), 0);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Pembayaran penuh setelah kuota slot terpenuhi</p>
        <h1 className="mt-0.5 font-display text-2xl font-bold text-gray-900">Pembayaran PO Supplier</h1>
      </div>

      {skemaBelumAda && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          Skema pembayaran PO Admin–Supplier belum aktif. Hubungi Admin untuk menjalankan <code>supabase/13-po-supplier.sql</code>.
        </div>
      )}

      <section aria-label="Ringkasan pembayaran" className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-[11px] text-gray-500">PO UMKM Aktif</p>
          <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-gray-900">{aktifRows.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-[11px] text-gray-500">Menunggu Slot Penuh</p>
          <p className="mt-0.5 truncate font-mono text-sm font-bold tabular-nums text-gray-900 sm:text-base">
            {rupiah(totalMenunggu)}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-[11px] text-gray-500">Lunas Dibayar Admin</p>
          <p className="mt-0.5 truncate font-mono text-sm font-bold tabular-nums text-emerald-700 sm:text-base">
            {rupiah(totalLunas)}
          </p>
        </div>
      </section>

      {/* Pembayaran Masuk dari Admin (langsung lunas, tanpa token) */}
      <section aria-label="Pembayaran masuk dari Admin" className="space-y-2.5">
        <h2 className="text-sm font-semibold text-gray-900">Pembayaran PO dari Admin Kulakno</h2>

        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white md:hidden">
          {daftarPo.map((po) => (
            <div key={po.id} className="flex items-center justify-between gap-2 p-3 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{po.nama_produk}</p>
                <p className="text-gray-500">
                  {po.total_slot} slot · {LABEL_METODE[po.metode_bayar] ?? po.metode_bayar}
                </p>
                <p className="font-mono text-[11px] text-gray-400">{po.kode_po}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono font-bold tabular-nums text-emerald-700">{rupiah(po.nominal_po)}</p>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700">
                  <Ikon nama="centang" className="h-3 w-3" />
                  <span>Lunas</span>
                </span>
              </div>
            </div>
          ))}
          {daftarPo.length === 0 && (
            <p className="p-6 text-center text-xs text-gray-500">
              Belum ada pembayaran masuk. Pembayaran diproses Admin setelah kuota slot produk penuh.
            </p>
          )}
        </div>

        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-600">
              <tr>
                <th className="px-3.5 py-2.5">Kode PO</th>
                <th className="px-3 py-2.5">Produk</th>
                <th className="px-3 py-2.5">Slot</th>
                <th className="px-3 py-2.5">Metode Bayar</th>
                <th className="px-3 py-2.5 text-right">Nominal</th>
                <th className="px-3.5 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {daftarPo.map((po) => (
                <tr key={po.id} className="hover:bg-gray-50">
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-gray-800">{po.kode_po}</td>
                  <td className="px-3 py-2.5 font-medium text-gray-900">{po.nama_produk}</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-gray-700">{po.total_slot}</td>
                  <td className="px-3 py-2.5 text-gray-600">{LABEL_METODE[po.metode_bayar] ?? po.metode_bayar}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums text-emerald-700">
                    {rupiah(po.nominal_po)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      <Ikon nama="centang" className="h-3 w-3" />
                      <span>Lunas Dibayar</span>
                    </span>
                  </td>
                </tr>
              ))}
              {daftarPo.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-500">
                    Belum ada pembayaran masuk. Pembayaran diproses Admin setelah kuota slot produk penuh.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rincian Pesanan UMKM */}
      <section aria-label="Rincian pesanan UMKM" className="space-y-2.5">
        <h2 className="text-sm font-semibold text-gray-900">Rincian Pesanan UMKM (DP Sukses)</h2>

        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white md:hidden">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-2 p-3 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{r.nama_produk}</p>
                <p className="text-gray-600">
                  {r.nama_umkm} · {r.jumlah} slot · <span className="font-mono">{r.kode_invoice}</span>
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono font-semibold tabular-nums text-gray-900">{rupiah(r.total)}</p>
                <p className="text-[11px] text-emerald-700">
                  {r.kuotaGagal ? "Kuota Gagal" : r.po_supplier_id ? "Sudah Dibayar" : "Menunggu Penuh"}
                </p>
              </div>
            </div>
          ))}
          {rows.length === 0 && (
            <p className="p-6 text-center text-xs text-gray-500">Belum ada pesanan DP sukses.</p>
          )}
        </div>

        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-600">
              <tr>
                <th className="px-3.5 py-2.5">Invoice</th>
                <th className="px-3 py-2.5">Produk &amp; UMKM</th>
                <th className="px-3 py-2.5">Slot</th>
                <th className="px-3 py-2.5 text-right">Nilai PO</th>
                <th className="px-3.5 py-2.5 text-right">Status Bayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-3.5 py-2.5 font-mono text-gray-700">{r.kode_invoice}</td>
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-gray-900">{r.nama_produk}</p>
                    <p className="text-gray-500">{r.nama_umkm}</p>
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-gray-700">{r.jumlah}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums text-gray-900">
                    {rupiah(r.total)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    {r.kuotaGagal ? (
                      <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 font-medium text-red-700">
                        Kuota Gagal
                      </span>
                    ) : r.po_supplier_id ? (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                        Sudah Dibayar
                      </span>
                    ) : (
                      <span className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 font-medium text-gray-700">
                        Menunggu Penuh
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-500">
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
