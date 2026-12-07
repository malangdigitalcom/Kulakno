import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/po";

export const metadata = { title: "Pesanan PO — Admin Kulakno" };
const FILTER = ["sukses", "menunggu", "gagal", "batal", "semua"];

// US-54: rekap pesanan PO masuk; DP sukses langsung muncul. Pelunasan COD terjadi di luar aplikasi.
export default async function Pesanan({ searchParams }) {
  const sp = await searchParams;
  const f = FILTER.includes(sp.status) ? sp.status : "sukses";
  let q = supabaseAdmin()
    .from("pesanan_po")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (f !== "semua") q = q.eq("status_dp", f);
  const { data } = await q;

  const rows = data ?? [];
  const produkIds = [...new Set(rows.map((p) => p.produk_id).filter(Boolean))];

  let supplierByProdukId = {};
  if (produkIds.length > 0) {
    // Sesuaikan nama kolom supplier di tabel `produk` jika memakai nama lain (mis. `nama_supplier`)
    const { data: produkList } = await supabaseAdmin()
      .from("produk")
      .select("id, supplier")
      .in("id", produkIds);

    supplierByProdukId = Object.fromEntries(
      (produkList ?? []).map((pr) => [pr.id, pr.supplier])
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-bold">Pesanan PO Masuk</h1>
        <a href="/admin/ekspor" className="rounded-lg border px-4 py-2 text-sm">⬇ Ekspor CSV</a>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {FILTER.map((x) => (
          <Link
            key={x}
            href={`/admin/pesanan?status=${x}`}
            className={`rounded-full border px-3 py-1 ${f === x ? "bg-emerald-600 text-white" : ""}`}
          >
            {x === "semua" ? "Semua" : STATUS_LABEL[x]}
          </Link>
        ))}
      </div>
      <p className="rounded bg-amber-50 p-2 text-sm text-amber-900">
        Sisa pembayaran diselesaikan melalui <b>COD di luar aplikasi</b> — aplikasi tidak memproses pelunasan maupun akuntansi.
      </p>
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              {["ID UMKM", "Nama UMKM", "Pesan apa", "Jumlah", "Supplier siapa", "Total", "DP", "Sisa COD", "Status DP", "Waktu"].map((h) => (
                <th key={h} className="p-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const namaSupplier = p.supplier || supplierByProdukId[p.produk_id] || "-";
              return (
                <tr key={p.id} className="border-t align-top">
                  <td className="p-2 font-mono text-xs">{p.umkm_id.slice(0, 8)}…</td>
                  <td className="p-2">{p.nama_umkm}</td>
                  <td className="p-2">{p.nama_produk}{p.varian && ` (${p.varian})`}</td>
                  <td className="p-2">{p.jumlah}</td>
                  <td className="p-2">{namaSupplier}</td>
                  <td className="p-2">{rupiah(p.total)}</td>
                  <td className="p-2">{rupiah(p.dp_nominal)}</td>
                  <td className="p-2">
                    {rupiah(p.sisa_cod)}<br />
                    <span className="text-xs text-gray-500">COD luar app</span>
                  </td>
                  <td className="p-2">{STATUS_LABEL[p.status_dp]}</td>
                  <td className="p-2">{new Date(p.created_at).toLocaleString("id-ID")}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={10} className="p-6 text-center text-gray-500">Belum ada pesanan pada filter ini.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}