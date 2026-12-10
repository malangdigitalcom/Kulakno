import Link from "next/link";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal, STATUS_KIRIM_LABEL, STATUS_LABEL } from "@/lib/po";

export const metadata = { title: "Daftar PO Masuk — Portal Supplier Kulakno" };
export const dynamic = "force-dynamic";

const FILTER = ["semua", "sukses", "menunggu", "dikirim", "selesai", "refund"];
const FILTER_LABEL = {
  semua: "Semua",
  sukses: "DP Sukses",
  menunggu: "Menunggu DP",
  dikirim: "Sedang Dikirim",
  selesai: "Diterima & Lunas",
  refund: "Kuota Gagal / Refund",
};

function badgeDp(status, kuotaGagal) {
  if (kuotaGagal) return "border-red-200 bg-red-50 text-red-700";
  if (status === "sukses") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "gagal" || status === "batal") return "border-red-200 bg-red-50 text-red-700";
  return "border-gray-200 bg-gray-50 text-gray-700";
}

function labelKirim(p) {
  if (p.kuotaGagal) return p.refund_lunas ? "Refund Selesai" : "Perlu Refund DP";
  if (p.status_dp !== "sukses") return "Belum diproses";
  if (p.status_kirim === "diterima" || p.cod_lunas) return "Diterima & Lunas COD";
  return STATUS_KIRIM_LABEL[p.status_kirim] ?? "Menunggu Proses PO";
}

export default async function SupplierPesanan({ searchParams }) {
  const { akun } = await requireSupplier("/supplier/pesanan");
  const sp = await searchParams;
  const f = FILTER.includes(sp.status) ? sp.status : "semua";
  const db = supabaseAdmin();

  const { data: myProducts } = await db
    .from("produk")
    .select("id, nama, batas_po, sisa_slot, slot_total")
    .eq("supplier_id", akun.id);

  const produkList = myProducts ?? [];
  const produkIds = produkList.map((p) => p.id);
  const produkById = Object.fromEntries(produkList.map((p) => [p.id, p]));

  let rawRows = [];
  if (produkIds.length > 0) {
    let q = db
      .from("pesanan_po")
      .select(
        "id, kode_invoice, nama_umkm, produk_id, nama_produk, varian, jumlah, harga_satuan, total, dp_persen, dp_nominal, sisa_cod, status_dp, status_kirim, cod_lunas, cod_lunas_at, refund_lunas, refund_at, metode_lunas, created_at",
      )
      .in("produk_id", produkIds)
      .order("created_at", { ascending: false })
      .limit(200);

    if (f === "sukses" || f === "dikirim" || f === "selesai" || f === "refund") {
      q = q.eq("status_dp", "sukses");
    } else if (f === "menunggu") {
      q = q.eq("status_dp", "menunggu");
    }
    const { data } = await q;
    rawRows = data ?? [];
  }

  const sekarang = new Date();
  const rowsEnriched = rawRows.map((p) => {
    const prod = p.produk_id ? produkById[p.produk_id] : null;
    const kuotaGagal = isKuotaGagal(prod, p.status_dp, sekarang);
    return { ...p, prod, kuotaGagal };
  });

  const rows = rowsEnriched.filter((p) => {
    if (f === "refund") return p.kuotaGagal;
    if (f === "dikirim") return !p.kuotaGagal && p.status_kirim === "dikirim" && !p.cod_lunas;
    if (f === "selesai") return !p.kuotaGagal && (p.status_kirim === "diterima" || p.cod_lunas);
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-emerald-700">Pantau PO masuk</p>
        <h1 className="mt-0.5 font-display text-2xl font-bold text-gray-900">Daftar PO Produk Anda</h1>
        <p className="mt-1 text-xs text-gray-500">
          Pengiriman dan verifikasi COD dikoordinasikan oleh Admin Kulakno. Data pribadi UMKM dijaga kerahasiaannya.
        </p>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
        {FILTER.map((x) => (
          <Link
            key={x}
            href={`/supplier/pesanan?status=${x}`}
            className={`inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              f === x
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {FILTER_LABEL[x]}
          </Link>
        ))}
      </div>

      {/* Kartu mobile */}
      <div className="space-y-3 md:hidden">
        {rows.map((p) => (
          <div key={p.id} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-gray-900">{p.nama_produk}</p>
                {p.varian && <p className="text-xs text-gray-500">Varian: {p.varian}</p>}
                <p className="mt-1 text-xs text-gray-600">
                  Pemesan: <span className="font-medium text-gray-900">{p.nama_umkm}</span> · {p.jumlah} slot
                </p>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeDp(p.status_dp, p.kuotaGagal)}`}>
                {p.kuotaGagal ? "Kuota Gagal" : (STATUS_LABEL[p.status_dp] ?? p.status_dp)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-50 p-2.5 text-xs">
              <div>
                <p className="text-gray-500">Total nilai PO</p>
                <p className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">{rupiah(p.total)}</p>
              </div>
              <div>
                <p className="text-gray-500">DP / Sisa COD</p>
                <p className="mt-0.5 font-mono tabular-nums text-emerald-700">DP {rupiah(p.dp_nominal)}</p>
                <p className="font-mono tabular-nums text-gray-600">COD {rupiah(p.sisa_cod)}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2 text-xs">
              <span className="font-mono text-gray-500">{p.kode_invoice}</span>
              <span className="font-medium text-gray-800">{labelKirim(p)}</span>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Belum ada pesanan PO pada filter ini.
          </div>
        )}
      </div>

      {/* Tabel desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3">Invoice &amp; Tanggal</th>
              <th className="px-4 py-3">Produk &amp; Slot</th>
              <th className="px-4 py-3">Pemesan UMKM</th>
              <th className="px-4 py-3">Nilai PO</th>
              <th className="px-4 py-3">Status DP</th>
              <th className="px-4 py-3">Status Proses</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <p className="font-mono text-xs font-semibold text-gray-900">{p.kode_invoice}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {new Date(p.created_at).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Jakarta",
                    })}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{p.nama_produk}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {p.jumlah} slot{p.varian ? ` · ${p.varian}` : ""}
                  </p>
                </td>
                <td className="px-4 py-3 text-gray-700">{p.nama_umkm}</td>
                <td className="px-4 py-3">
                  <p className="font-mono font-semibold tabular-nums text-gray-900">{rupiah(p.total)}</p>
                  <p className="font-mono text-xs tabular-nums text-emerald-700">DP {rupiah(p.dp_nominal)}</p>
                  <p className="font-mono text-xs tabular-nums text-gray-500">COD {rupiah(p.sisa_cod)}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeDp(p.status_dp, p.kuotaGagal)}`}>
                    {p.kuotaGagal ? "Kuota Gagal" : (STATUS_LABEL[p.status_dp] ?? p.status_dp)}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs font-medium text-gray-800">{labelKirim(p)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                  Belum ada pesanan PO pada filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
