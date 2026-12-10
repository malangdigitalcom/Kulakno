import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal, METODE_LUNAS } from "@/lib/po";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Rekap Pembayaran — Portal Supplier Kulakno" };
export const dynamic = "force-dynamic";

export default async function SupplierPembayaran() {
  const { akun } = await requireSupplier("/supplier/pembayaran");
  const db = supabaseAdmin();

  const { data: myProducts } = await db
    .from("produk")
    .select("id, batas_po, sisa_slot, slot_total")
    .eq("supplier_id", akun.id);

  const produkList = myProducts ?? [];
  const produkIds = produkList.map((p) => p.id);
  const produkById = Object.fromEntries(produkList.map((p) => [p.id, p]));

  let orders = [];
  if (produkIds.length > 0) {
    const { data } = await db
      .from("pesanan_po")
      .select(
        "id, kode_invoice, nama_umkm, produk_id, nama_produk, jumlah, total, dp_nominal, sisa_cod, status_dp, status_kirim, cod_lunas, cod_lunas_at, refund_lunas, refund_at, metode_lunas, created_at",
      )
      .in("produk_id", produkIds)
      .eq("status_dp", "sukses")
      .order("created_at", { ascending: false })
      .limit(200);
    orders = data ?? [];
  }

  const sekarang = new Date();
  const rows = orders.map((o) => {
    const prod = o.produk_id ? produkById[o.produk_id] : null;
    const kuotaGagal = isKuotaGagal(prod, o.status_dp, sekarang);
    return { ...o, kuotaGagal };
  });

  const aktifRows = rows.filter((r) => !r.kuotaGagal);
  const refundRows = rows.filter((r) => r.kuotaGagal);

  const totalNilaiPo = aktifRows.reduce((s, r) => s + Number(r.total || 0), 0);
  const dpMasuk = aktifRows.reduce((s, r) => s + Number(r.dp_nominal || 0), 0);
  const codLunas = aktifRows
    .filter((r) => r.cod_lunas || r.status_kirim === "diterima")
    .reduce((s, r) => s + Number(r.sisa_cod || 0), 0);
  const codMenunggu = aktifRows
    .filter((r) => !r.cod_lunas && r.status_kirim !== "diterima")
    .reduce((s, r) => s + Number(r.sisa_cod || 0), 0);

  const ringkasan = [
    { label: "Total nilai PO aktif", nilai: rupiah(totalNilaiPo), ket: `${aktifRows.length} pesanan valid`, ikon: "struk" },
    { label: "DP masuk (sistem)", nilai: rupiah(dpMasuk), ket: "Terkunci oleh UMKM", ikon: "uang" },
    { label: "Sisa COD menunggu", nilai: rupiah(codMenunggu), ket: "Dibayar saat serah terima", ikon: "jam" },
    { label: "COD sudah lunas", nilai: rupiah(codLunas), ket: `${refundRows.length} PO kuota gagal`, ikon: "centang" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-emerald-700">Keuangan &amp; pelunasan PO</p>
        <h1 className="mt-0.5 font-display text-2xl font-bold text-gray-900">Rekap Pembayaran</h1>
      </div>

      <section aria-label="Ringkasan pembayaran" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-xl border border-gray-200 bg-white p-4">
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

      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed text-emerald-900">
        Alur pembayaran Kulakno: UMKM membayar DP di awal untuk mengunci slot PO. Setelah barang dikirim dan dipindai oleh UMKM saat serah terima, pelunasan sisa COD dicatat otomatis dan berstatus Lunas COD.
      </div>

      {/* Kartu mobile */}
      <div className="space-y-3 md:hidden">
        {rows.map((r) => (
          <div key={r.id} className="space-y-2.5 rounded-xl border border-gray-200 bg-white p-4 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono font-semibold text-gray-900">{r.kode_invoice}</p>
                <p className="mt-0.5 text-sm font-semibold text-gray-900">{r.nama_produk}</p>
                <p className="text-gray-600">{r.nama_umkm} · {r.jumlah} slot</p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  r.kuotaGagal
                    ? "border-red-200 bg-red-50 text-red-700"
                    : r.cod_lunas || r.status_kirim === "diterima"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 bg-gray-50 text-gray-700"
                }`}
              >
                {r.kuotaGagal
                  ? r.refund_lunas
                    ? "Refund Lunas"
                    : "Perlu Refund"
                  : r.cod_lunas || r.status_kirim === "diterima"
                    ? "Lunas COD"
                    : "Menunggu COD"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2.5">
              <div>
                <p className="text-gray-500">Total</p>
                <p className="font-mono font-semibold tabular-nums text-gray-900">{rupiah(r.total)}</p>
              </div>
              <div>
                <p className="text-gray-500">DP</p>
                <p className="font-mono font-semibold tabular-nums text-emerald-700">{rupiah(r.dp_nominal)}</p>
              </div>
              <div>
                <p className="text-gray-500">Sisa COD</p>
                <p className="font-mono font-semibold tabular-nums text-gray-900">{rupiah(r.sisa_cod)}</p>
              </div>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Belum ada transaksi DP sukses untuk produk Anda.
          </div>
        )}
      </div>

      {/* Tabel desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Produk &amp; Pemesan</th>
              <th className="px-4 py-3">Total PO</th>
              <th className="px-4 py-3">DP Masuk</th>
              <th className="px-4 py-3">Sisa COD</th>
              <th className="px-4 py-3">Status Pelunasan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => {
              const selesai = !r.kuotaGagal && (r.cod_lunas || r.status_kirim === "diterima");
              return (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-semibold text-gray-900">{r.kode_invoice}</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {new Date(r.created_at).toLocaleDateString("id-ID", {
                        dateStyle: "medium",
                        timeZone: "Asia/Jakarta",
                      })}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{r.nama_produk}</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {r.nama_umkm} · {r.jumlah} slot
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-gray-900">{rupiah(r.total)}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-emerald-700">{rupiah(r.dp_nominal)}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-gray-900">{rupiah(r.sisa_cod)}</td>
                  <td className="px-4 py-3 text-xs">
                    {r.kuotaGagal ? (
                      <span className="inline-block rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 font-medium text-red-700">
                        {r.refund_lunas ? "Refund DP Lunas" : "Perlu Refund DP"}
                      </span>
                    ) : selesai ? (
                      <div>
                        <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                          Lunas COD
                        </span>
                        {r.metode_lunas && (
                          <p className="mt-1 text-gray-500">{METODE_LUNAS[r.metode_lunas] ?? r.metode_lunas}</p>
                        )}
                      </div>
                    ) : (
                      <span className="inline-block rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 font-medium text-gray-700">
                        Menunggu Serah Terima
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                  Belum ada transaksi DP sukses untuk produk Anda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
