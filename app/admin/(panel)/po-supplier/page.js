import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal, METODE_SUPPLIER } from "@/lib/po";
import Ikon from "@/components/Ikon";
import { FormBatalPo, FormBuatBayarPo, FormTautkanSupplier } from "./FormBayarSupplier";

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
      .select("id, kode_po, supplier_id, produk_id, nama_produk, total_slot, nominal_po, metode_bayar, status, token_konfirmasi, dibayar_at, selesai_at, catatan, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    db
      .from("supplier_akun")
      .select("id, nama_supplier, terverifikasi, aktif")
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

  // Kelompokkan pesanan DP sukses (belum kuota gagal & belum punya po_supplier_id) per produk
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

  const antrean = Array.from(grupMap.values());
  const daftarPo = rawPoSup ?? [];
  const menungguKonfirmasi = daftarPo.filter((p) => p.status === "dibayar");
  const selesaiCount = daftarPo.filter((p) => p.status === "selesai").length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-emerald-700">Pembayaran sederhana tanpa tracking</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">PO &amp; Bayar Supplier</h1>
        <p className="mt-1 text-xs text-gray-500">
          Buat PO dan bayar simulasi ke Supplier. Berikan <strong>Token Konfirmasi</strong> kepada Supplier untuk menyelesaikan transaksi.
        </p>
      </div>

      {skemaBelumAda && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Skema database belum diperbarui. Jalankan <code>supabase/13-po-supplier.sql</code> di Supabase SQL Editor.
        </div>
      )}

      {/* Ringkasan 3 kartu */}
      <section aria-label="Ringkasan PO supplier" className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-gray-200 bg-white p-3.5">
          <p className="text-xs text-gray-500">Siap Dibayar</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-gray-900">{antrean.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-3.5">
          <p className="text-xs text-gray-500">Menunggu Token</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700">{menungguKonfirmasi.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-3.5">
          <p className="text-xs text-gray-500">Selesai</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-gray-900">{selesaiCount}</p>
        </div>
      </section>

      {/* Antrean PO Siap Dibayar ke Supplier */}
      <section aria-label="Siap bayar ke supplier" className="space-y-3">
        <h2 className="text-base font-semibold text-gray-900">Siap Dibuat PO &amp; Dibayar ke Supplier</h2>

        {antrean.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            Tidak ada antrean PO DP sukses yang belum dibayarkan ke supplier.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {antrean.map((item) => (
              <article key={item.produkId} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900">{item.namaProduk}</h3>
                    <p className="mt-0.5 text-xs text-gray-600">
                      Supplier: <strong className="text-gray-900">{item.namaSupplier || "Belum ditautkan"}</strong>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-emerald-700">
                    {item.totalSlot} slot ({item.jumlahOrder} PO)
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs">
                  <span className="text-gray-500">Total Tagihan PO</span>
                  <span className="font-mono text-sm font-bold tabular-nums text-gray-900">{rupiah(item.nominalPo)}</span>
                </div>

                {item.supplierId ? (
                  <FormBuatBayarPo produkId={item.produkId} namaProduk={item.namaProduk} />
                ) : (
                  <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-2.5">
                    <p className="text-xs text-gray-600">Tautkan produk lama ini ke akun supplier terlebih dahulu:</p>
                    <FormTautkanSupplier produkId={item.produkId} suppliers={listSupplier ?? []} />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Riwayat PO & Token Supplier */}
      <section aria-label="Daftar PO supplier dan token" className="space-y-3">
        <h2 className="text-base font-semibold text-gray-900">Riwayat PO &amp; Token Konfirmasi</h2>

        {/* Kartu mobile */}
        <div className="space-y-3 md:hidden">
          {daftarPo.map((po) => {
            const sup = supplierMap[po.supplier_id];
            return (
              <article key={po.id} className="space-y-2.5 rounded-xl border border-gray-200 bg-white p-3.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono font-semibold text-gray-900">{po.kode_po}</p>
                    <p className="mt-0.5 text-sm font-semibold text-gray-900">{po.nama_produk}</p>
                    <p className="text-gray-600">{sup?.nama_supplier ?? "-"} · {po.total_slot} slot</p>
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
                    {po.status === "selesai" ? "Selesai" : po.status === "batal" ? "Dibatalkan" : "Dibayar"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                  <span className="text-gray-500">{LABEL_METODE[po.metode_bayar] ?? po.metode_bayar}</span>
                  <span className="font-mono font-bold tabular-nums text-gray-900">{rupiah(po.nominal_po)}</span>
                </div>

                {po.status === "dibayar" && po.token_konfirmasi && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                    <div>
                      <p className="text-[11px] text-emerald-700">Token untuk Supplier:</p>
                      <p className="font-mono text-base font-bold tracking-wider text-gray-900">{po.token_konfirmasi}</p>
                    </div>
                    <FormBatalPo id={po.id} kodePo={po.kode_po} />
                  </div>
                )}

                {po.status === "selesai" && (
                  <p className="flex items-center gap-1 text-emerald-700">
                    <Ikon nama="centang" className="h-3.5 w-3.5" />
                    <span>Dikonfirmasi Supplier pada {po.selesai_at ? new Date(po.selesai_at).toLocaleDateString("id-ID") : "-"}</span>
                  </p>
                )}
              </article>
            );
          })}
          {daftarPo.length === 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
              Belum ada PO supplier yang dibuat.
            </div>
          )}
        </div>

        {/* Tabel desktop */}
        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
              <tr>
                <th className="px-4 py-3">Kode PO &amp; Supplier</th>
                <th className="px-3 py-3">Produk &amp; Slot</th>
                <th className="px-3 py-3">Nominal &amp; Metode</th>
                <th className="px-3 py-3">Token Konfirmasi</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {daftarPo.map((po) => {
                const sup = supplierMap[po.supplier_id];
                return (
                  <tr key={po.id} className="align-top hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-gray-900">{po.kode_po}</p>
                      <p className="mt-0.5 text-xs text-gray-700">{sup?.nama_supplier ?? "-"}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-gray-900">{po.nama_produk}</p>
                      <p className="mt-0.5 font-mono text-xs text-gray-500">{po.total_slot} slot</p>
                    </td>
                    <td className="px-3 py-3 text-xs">
                      <p className="font-mono text-sm font-bold tabular-nums text-gray-900">{rupiah(po.nominal_po)}</p>
                      <p className="mt-0.5 text-gray-500">{LABEL_METODE[po.metode_bayar] ?? po.metode_bayar}</p>
                    </td>
                    <td className="px-3 py-3">
                      {po.status === "dibayar" && po.token_konfirmasi ? (
                        <span className="inline-block rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-emerald-700">
                          {po.token_konfirmasi}
                        </span>
                      ) : po.status === "selesai" ? (
                        <span className="text-xs text-emerald-700">Token dipakai</span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {po.status === "selesai" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <Ikon nama="centang" className="h-3.5 w-3.5" />
                          <span>Selesai</span>
                        </span>
                      ) : po.status === "batal" ? (
                        <span className="inline-block rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                          Dibatalkan
                        </span>
                      ) : (
                        <div className="flex flex-col items-end gap-1.5">
                          <span className="inline-block rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-semibold text-gray-800">
                            Dibayar · Menunggu Token
                          </span>
                          <FormBatalPo id={po.id} kodePo={po.kode_po} />
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {daftarPo.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    Belum ada PO supplier yang dibuat.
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
