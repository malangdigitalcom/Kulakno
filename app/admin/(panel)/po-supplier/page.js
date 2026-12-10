import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal, METODE_SUPPLIER } from "@/lib/po";
import Ikon from "@/components/Ikon";
import { FormBuatBayarPo, FormTautkanSupplier } from "./FormBayarSupplier";

export const metadata = { title: "PO & Bayar Supplier — Admin Kulakno" };
export const dynamic = "force-dynamic";

const LABEL_METODE = Object.fromEntries(METODE_SUPPLIER.map((m) => [m.id, m.label]));

export default async function PoSupplierAdmin() {
  await requireAdmin();
  const db = supabaseAdmin();

  const [
    { data: rawOrders, error: orderErr },
    { data: rawPoSup, error: poErr },
    { data: listSupplier },
  ] = await Promise.all([
    db
      .from("pesanan_po")
      .select("id, produk_id, nama_produk, jumlah, total, status_dp, po_supplier_id")
      .eq("status_dp", "sukses")
      .is("po_supplier_id", null)
      .limit(400),
    db
      .from("po_supplier")
      .select("id, kode_po, supplier_id, produk_id, nama_produk, total_slot, nominal_po, metode_bayar, status, dibayar_at, selesai_at, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    db
      .from("supplier_akun")
      .select("id, nama_supplier")
      .order("nama_supplier"),
  ]);

  const skemaBelumAda =
    (orderErr && orderErr.code === "42703") ||
    (poErr && (poErr.code === "42P01" || poErr.code === "42703"));

  const orders = rawOrders ?? [];
  const produkIds = [...new Set(orders.map((o) => o.produk_id).filter(Boolean))];
  let produkMap = {};
  if (produkIds.length > 0) {
    const { data: prods } = await db
      .from("produk")
      .select("id, nama, supplier, supplier_id, batas_po, sisa_slot, slot_total")
      .in("id", produkIds);
    produkMap = Object.fromEntries((prods ?? []).map((p) => [p.id, p]));
  }

  const supplierMap = Object.fromEntries((listSupplier ?? []).map((s) => [s.id, s]));
  const sekarang = new Date();

  const grupMap = new Map();
  for (const o of orders) {
    if (!o.produk_id) continue;
    const prod = produkMap[o.produk_id];
    if (!prod || isKuotaGagal(prod, o.status_dp, sekarang)) continue;

    if (!grupMap.has(o.produk_id)) {
      grupMap.set(o.produk_id, {
        produkId: o.produk_id,
        namaProduk: prod.nama,
        supplierId: prod.supplier_id,
        namaSupplier: prod.supplier_id ? (supplierMap[prod.supplier_id]?.nama_supplier ?? prod.supplier) : prod.supplier,
        sisaSlot: Number(prod.sisa_slot ?? 0),
        slotTotal: Number(prod.slot_total ?? 0),
        totalSlot: 0,
        nominalPo: 0,
        jumlahOrder: 0,
      });
    }
    const g = grupMap.get(o.produk_id);
    g.totalSlot += Number(o.jumlah || 0);
    g.nominalPo += Number(o.total || 0);
    g.jumlahOrder += 1;
  }

  const antrean = Array.from(grupMap.values()).sort((a, b) => Number(a.sisaSlot > 0) - Number(b.sisaSlot > 0));
  const siapBayarCount = antrean.filter((a) => a.sisaSlot <= 0).length;
  const tungguPenuhCount = antrean.filter((a) => a.sisaSlot > 0).length;

  const daftarPo = (rawPoSup ?? []).filter((p) => p.status !== "batal");
  const totalLunasNominal = daftarPo.reduce((s, p) => s + Number(p.nominal_po || 0), 0);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Pembayaran langsung setelah slot penuh (simulasi)</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">PO &amp; Bayar Supplier</h1>
      </div>

      {skemaBelumAda && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          Jalankan <code>supabase/13-po-supplier.sql</code> di Supabase SQL Editor terlebih dahulu.
        </div>
      )}

      {/* Ringkasan ringkas */}
      <section aria-label="Ringkasan PO supplier" className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-[11px] text-gray-500">Siap Bayar (Penuh)</p>
          <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-emerald-700">{siapBayarCount}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-[11px] text-gray-500">Tunggu Slot Penuh</p>
          <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-gray-900">{tungguPenuhCount}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-[11px] text-gray-500">Total Dibayar ({daftarPo.length})</p>
          <p className="mt-0.5 truncate font-mono text-sm font-bold tabular-nums text-gray-900 sm:text-base">
            {rupiah(totalLunasNominal)}
          </p>
        </div>
      </section>

      {/* Antrean PO Produk (Ringkas) */}
      <section aria-label="Daftar tagihan PO supplier" className="space-y-2.5">
        <h2 className="text-sm font-semibold text-gray-900">Tagihan PO Produk</h2>

        {/* Mobile list ringkas */}
        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white md:hidden">
          {antrean.map((item) => {
            const penuh = item.sisaSlot <= 0;
            return (
              <div key={item.produkId} className="space-y-2 p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{item.namaProduk}</p>
                    <p className="text-gray-500">
                      {item.namaSupplier || "Belum ditautkan"} · {item.totalSlot} slot ({item.jumlahOrder} PO)
                    </p>
                  </div>
                  <span className="shrink-0 font-mono font-bold tabular-nums text-gray-900">
                    {rupiah(item.nominalPo)}
                  </span>
                </div>

                {!item.supplierId ? (
                  <FormTautkanSupplier produkId={item.produkId} suppliers={listSupplier ?? []} />
                ) : penuh ? (
                  <FormBuatBayarPo produkId={item.produkId} namaProduk={item.namaProduk} />
                ) : (
                  <p className="inline-block rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-[11px] text-gray-600">
                    Menunggu slot penuh (sisa {item.sisaSlot}/{item.slotTotal})
                  </p>
                )}
              </div>
            );
          })}
          {antrean.length === 0 && (
            <p className="p-6 text-center text-xs text-gray-500">
              Tidak ada tagihan PO yang menunggu pembayaran.
            </p>
          )}
        </div>

        {/* Desktop table ringkas */}
        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-600">
              <tr>
                <th className="px-3.5 py-2.5">Produk &amp; Supplier</th>
                <th className="px-3 py-2.5">Kuota</th>
                <th className="px-3 py-2.5">Total Tagihan</th>
                <th className="px-3.5 py-2.5">Pembayaran Langsung (Simulasi)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {antrean.map((item) => {
                const penuh = item.sisaSlot <= 0;
                return (
                  <tr key={item.produkId} className="hover:bg-gray-50">
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-gray-900">{item.namaProduk}</p>
                      <p className="text-gray-500">
                        {item.namaSupplier || "Belum ditautkan"} · {item.jumlahOrder} PO UMKM
                      </p>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {penuh ? (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                          Penuh ({item.totalSlot} slot)
                        </span>
                      ) : (
                        <span className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-gray-600">
                          Sisa {item.sisaSlot}/{item.slotTotal}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-sm font-bold tabular-nums text-gray-900 whitespace-nowrap">
                      {rupiah(item.nominalPo)}
                    </td>
                    <td className="min-w-72 px-3.5 py-2.5">
                      {!item.supplierId ? (
                        <FormTautkanSupplier produkId={item.produkId} suppliers={listSupplier ?? []} />
                      ) : penuh ? (
                        <FormBuatBayarPo produkId={item.produkId} namaProduk={item.namaProduk} />
                      ) : (
                        <span className="text-gray-500">Dibayar sekaligus setelah slot penuh</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {antrean.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-500">
                    Tidak ada tagihan PO yang menunggu pembayaran.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Riwayat Pembayaran Supplier (Ringkas tanpa token) */}
      <section aria-label="Riwayat pembayaran supplier" className="space-y-2.5">
        <h2 className="text-sm font-semibold text-gray-900">Riwayat Pembayaran ke Supplier</h2>

        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white md:hidden">
          {daftarPo.map((po) => {
            const sup = supplierMap[po.supplier_id];
            return (
              <div key={po.id} className="flex items-center justify-between gap-2 p-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">{po.nama_produk}</p>
                  <p className="text-gray-500">
                    {sup?.nama_supplier ?? "-"} · {po.total_slot} slot · <span className="font-mono">{po.kode_po}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono font-bold tabular-nums text-gray-900">{rupiah(po.nominal_po)}</p>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700">
                    <Ikon nama="centang" className="h-3 w-3" />
                    <span>Lunas</span>
                  </span>
                </div>
              </div>
            );
          })}
          {daftarPo.length === 0 && (
            <p className="p-6 text-center text-xs text-gray-500">Belum ada pembayaran PO ke supplier.</p>
          )}
        </div>

        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-600">
              <tr>
                <th className="px-3.5 py-2.5">Kode PO</th>
                <th className="px-3 py-2.5">Produk &amp; Supplier</th>
                <th className="px-3 py-2.5">Slot</th>
                <th className="px-3 py-2.5">Metode</th>
                <th className="px-3 py-2.5 text-right">Nominal</th>
                <th className="px-3.5 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {daftarPo.map((po) => {
                const sup = supplierMap[po.supplier_id];
                return (
                  <tr key={po.id} className="hover:bg-gray-50">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-gray-800">{po.kode_po}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-gray-900">{po.nama_produk}</p>
                      <p className="text-gray-500">{sup?.nama_supplier ?? "-"}</p>
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-gray-700">{po.total_slot}</td>
                    <td className="px-3 py-2.5 text-gray-600">{LABEL_METODE[po.metode_bayar] ?? po.metode_bayar}</td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums text-gray-900">
                      {rupiah(po.nominal_po)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                        <Ikon nama="centang" className="h-3 w-3" />
                        <span>Lunas</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
              {daftarPo.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-500">
                    Belum ada pembayaran PO ke supplier.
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
