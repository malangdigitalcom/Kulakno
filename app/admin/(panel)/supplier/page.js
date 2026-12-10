import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import Ikon from "@/components/Ikon";
import StatusSupplierForm from "./StatusSupplierForm";

export const metadata = { title: "Kelola Supplier — Admin Kulakno" };
export const dynamic = "force-dynamic";

export default async function KelolaSupplierAdmin({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.replace(/[%,()*\\."']/g, " ").trim().slice(0, 60) : "";
  const db = supabaseAdmin();

  let query = db
    .from("supplier_akun")
    .select("id, nama_supplier, nama_pic, kontak, email, alamat, maps_url, terverifikasi, aktif, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (q) {
    query = query.or(`nama_supplier.ilike.%${q}%,nama_pic.ilike.%${q}%,email.ilike.%${q}%,kontak.ilike.%${q}%`);
  }

  const { data: listSupplier, error } = await query;
  const rows = listSupplier ?? [];

  const { data: produkList } = await db
    .from("produk")
    .select("id, supplier_id, aktif")
    .not("supplier_id", "is", null);

  const countBySupplier = {};
  for (const p of produkList ?? []) {
    if (!countBySupplier[p.supplier_id]) countBySupplier[p.supplier_id] = { total: 0, aktif: 0 };
    countBySupplier[p.supplier_id].total += 1;
    if (p.aktif) countBySupplier[p.supplier_id].aktif += 1;
  }

  const terverifikasiCount = rows.filter((s) => s.terverifikasi).length;
  const menungguCount = rows.filter((s) => !s.terverifikasi && s.aktif).length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-emerald-700">Mitra pemasok &amp; produsen</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Kelola &amp; Verifikasi Supplier</h1>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Skema database supplier belum dijalankan. Jalankan file <code>supabase/12-role-supplier.sql</code> di Supabase SQL Editor.
        </div>
      )}

      <section aria-label="Ringkasan mitra supplier" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Total Supplier</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="toko" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">{rows.length}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Terverifikasi</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="centang" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700">{terverifikasiCount}</p>
        </div>

        <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-3.5 sm:col-span-1 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Menunggu Verifikasi</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="jam" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">{menungguCount}</p>
        </div>
      </section>

      <form className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400">
            <Ikon nama="cari" className="h-4 w-4" />
          </span>
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari nama supplier, PIC, email, atau nomor WA..."
            aria-label="Cari Supplier"
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-emerald-800"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="min-h-10 flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 sm:flex-none"
          >
            Cari
          </button>
          {q && (
            <Link
              href="/admin/supplier"
              className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {/* Kartu mobile */}
      <div className="space-y-3 md:hidden">
        {rows.map((s) => {
          const stats = countBySupplier[s.id] ?? { total: 0, aktif: 0 };
          const mapsValid = s.maps_url && /^https:\/\//i.test(s.maps_url);
          return (
            <article key={s.id} className="space-y-2.5 rounded-xl border border-gray-200 bg-white p-3.5 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-gray-900">{s.nama_supplier}</h2>
                  <p className="text-xs text-gray-600">PIC: {s.nama_pic}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    !s.aktif
                      ? "border-red-200 bg-red-50 text-red-700"
                      : s.terverifikasi
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 bg-gray-50 text-gray-700"
                  }`}
                >
                  {!s.aktif ? "Nonaktif" : s.terverifikasi ? "Terverifikasi" : "Menunggu Verifikasi"}
                </span>
              </div>

              <div className="space-y-1 text-xs text-gray-600">
                <p className="font-mono text-gray-800">WA: {s.kontak}</p>
                <p className="break-all">{s.email}</p>
                <p className="font-mono text-emerald-700">
                  {stats.aktif}/{stats.total} produk aktif
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-2.5 text-xs">
                {s.alamat ? (
                  <>
                    <p className="text-gray-800">{s.alamat}</p>
                    {mapsValid && (
                      <a
                        href={s.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                      >
                        <Ikon nama="pin" className="h-3.5 w-3.5" />
                        <span>Buka Google Maps</span>
                      </a>
                    )}
                  </>
                ) : (
                  <p className="text-gray-500">Alamat belum dilengkapi.</p>
                )}
              </div>

              <StatusSupplierForm id={s.id} terverifikasi={Boolean(s.terverifikasi)} aktif={Boolean(s.aktif)} />
            </article>
          );
        })}
        {rows.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            {q ? "Tidak ada supplier yang cocok." : "Belum ada supplier terdaftar."}
          </div>
        )}
      </div>

      {/* Tabel desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3">Nama Supplier &amp; PIC</th>
              <th className="px-3 py-3">Kontak &amp; Email</th>
              <th className="px-3 py-3">Alamat &amp; Maps</th>
              <th className="px-3 py-3">Produk</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-4 py-3">Aksi Verifikasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rows.map((s) => {
              const stats = countBySupplier[s.id] ?? { total: 0, aktif: 0 };
              const mapsValid = s.maps_url && /^https:\/\//i.test(s.maps_url);
              return (
                <tr key={s.id} className="align-top transition-colors hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{s.nama_supplier}</p>
                    <p className="mt-0.5 text-xs text-gray-600">PIC: {s.nama_pic}</p>
                  </td>
                  <td className="px-3 py-3 text-xs">
                    <p className="font-mono text-gray-900">{s.kontak}</p>
                    <p className="mt-0.5 text-gray-600">{s.email}</p>
                  </td>
                  <td className="max-w-xs px-3 py-3 text-xs">
                    {s.alamat ? (
                      <>
                        <p className="text-gray-800">{s.alamat}</p>
                        {mapsValid && (
                          <a
                            href={s.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                          >
                            <Ikon nama="pin" className="h-3.5 w-3.5" />
                            <span>Buka Google Maps</span>
                          </a>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400">Belum dilengkapi</span>
                    )}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs tabular-nums text-emerald-700">
                    {stats.aktif}/{stats.total} aktif
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        !s.aktif
                          ? "border-red-200 bg-red-50 text-red-700"
                          : s.terverifikasi
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-gray-200 bg-gray-50 text-gray-700"
                      }`}
                    >
                      {!s.aktif ? "Nonaktif" : s.terverifikasi ? "Terverifikasi" : "Menunggu"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusSupplierForm id={s.id} terverifikasi={Boolean(s.terverifikasi)} aktif={Boolean(s.aktif)} />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  {q ? "Tidak ada supplier yang cocok." : "Belum ada supplier terdaftar."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
