import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import Ikon from "@/components/Ikon";
import StatusUmkmForm from "./StatusUmkmForm";

export const metadata = { title: "Kelola UMKM — Admin Kulakno" };
export const dynamic = "force-dynamic";

export default async function DaftarUmkmAdmin({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.replace(/[%,()*\\."']/g, " ").trim().slice(0, 60) : "";
  const db = supabaseAdmin();

  let query = db
    .from("umkm_akun")
    .select("id, nama_umkm, nama_pemilik, kontak, email, alamat, maps_url, terverifikasi, aktif, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (q) {
    query = query.or(`nama_umkm.ilike.%${q}%,nama_pemilik.ilike.%${q}%,email.ilike.%${q}%,kontak.ilike.%${q}%`);
  }

  let { data: listUmkm, error } = await query;
  if (error && error.code === "42703") {
    let fallback = db
      .from("umkm_akun")
      .select("id, nama_umkm, nama_pemilik, kontak, email, alamat, maps_url, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (q) {
      fallback = fallback.or(`nama_umkm.ilike.%${q}%,nama_pemilik.ilike.%${q}%,email.ilike.%${q}%,kontak.ilike.%${q}%`);
    }
    ({ data: listUmkm } = await fallback);
  }

  const rows = (listUmkm ?? []).map((u) => ({
    ...u,
    terverifikasi: u.terverifikasi ?? true,
    aktif: u.aktif ?? true,
  }));

  const { data: pesananAll } = await db
    .from("pesanan_po")
    .select("umkm_id, status_dp")
    .eq("status_dp", "sukses");

  const poCountByUmkm = {};
  for (const p of pesananAll ?? []) {
    poCountByUmkm[p.umkm_id] = (poCountByUmkm[p.umkm_id] || 0) + 1;
  }

  const alamatLengkapCount = rows.filter((u) => u.alamat && u.maps_url).length;
  const menungguVerifikasiCount = rows.filter((u) => !u.terverifikasi && u.aktif).length;
  const totalPoSukses = (pesananAll ?? []).length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-emerald-700">Mitra buying group</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Kelola &amp; Verifikasi UMKM</h1>
      </div>

      {/* Ringkasan */}
      <section aria-label="Ringkasan mitra UMKM" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Total UMKM</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="tim" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">{rows.length}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Menunggu Verifikasi</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="jam" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">{menungguVerifikasiCount}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Alamat Lengkap</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="pin" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700">{alamatLengkapCount}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Total PO DP Sukses</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="struk" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">{totalPoSukses}</p>
        </div>
      </section>

      {/* Pencarian */}
      <form className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400">
            <Ikon nama="cari" className="h-4 w-4" />
          </span>
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari nama UMKM, pemilik, email, atau nomor WA..."
            aria-label="Cari UMKM"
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
              href="/admin/umkm"
              className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {/* Tampilan kartu mobile */}
      <div className="space-y-3 md:hidden">
        {rows.map((u) => {
          const poSukses = poCountByUmkm[u.id] || 0;
          const mapsValid = u.maps_url && /^https:\/\//i.test(u.maps_url);
          return (
            <article key={u.id} className="space-y-2.5 rounded-xl border border-gray-200 bg-white p-3.5 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-gray-900">{u.nama_umkm}</h2>
                  <p className="text-xs text-gray-600">{u.nama_pemilik}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    !u.aktif
                      ? "border-red-200 bg-red-50 text-red-700"
                      : u.terverifikasi
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 bg-gray-50 text-gray-700"
                  }`}
                >
                  {!u.aktif ? "Nonaktif" : u.terverifikasi ? "Terverifikasi" : "Menunggu"}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                <div>
                  <p className="font-mono text-gray-800">WA: {u.kontak}</p>
                  <p className="break-all">{u.email}</p>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono font-semibold tabular-nums text-emerald-700">
                  {poSukses} PO
                </span>
              </div>

              <div className="rounded-lg bg-gray-50 p-2.5 text-xs">
                {u.alamat ? (
                  <>
                    <p className="text-gray-800">{u.alamat}</p>
                    {mapsValid && (
                      <a
                        href={u.maps_url}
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

              <StatusUmkmForm id={u.id} terverifikasi={Boolean(u.terverifikasi)} aktif={Boolean(u.aktif)} />
            </article>
          );
        })}
        {rows.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            {q ? "Tidak ada UMKM yang cocok." : "Belum ada UMKM terdaftar."}
          </div>
        )}
      </div>

      {/* Tampilan tabel desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3">Nama UMKM &amp; Pemilik</th>
              <th className="px-3 py-3">Kontak &amp; Email</th>
              <th className="px-3 py-3">Alamat &amp; Tag Maps</th>
              <th className="px-3 py-3">PO Sukses</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-4 py-3">Aksi Verifikasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rows.map((u) => {
              const poSukses = poCountByUmkm[u.id] || 0;
              const mapsValid = u.maps_url && /^https:\/\//i.test(u.maps_url);
              return (
                <tr key={u.id} className="align-top transition-colors hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{u.nama_umkm}</p>
                    <p className="mt-0.5 text-xs text-gray-600">{u.nama_pemilik}</p>
                  </td>
                  <td className="px-3 py-3 text-xs">
                    <p className="font-mono text-gray-900">{u.kontak}</p>
                    <p className="mt-0.5 text-gray-600">{u.email}</p>
                  </td>
                  <td className="max-w-xs px-3 py-3 text-xs">
                    {u.alamat ? (
                      <>
                        <p className="text-gray-800">{u.alamat}</p>
                        {mapsValid && (
                          <a
                            href={u.maps_url}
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
                  <td className="px-3 py-3 font-mono font-semibold tabular-nums text-emerald-700">
                    {poSukses}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        !u.aktif
                          ? "border-red-200 bg-red-50 text-red-700"
                          : u.terverifikasi
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-gray-200 bg-gray-50 text-gray-700"
                      }`}
                    >
                      {!u.aktif ? "Nonaktif" : u.terverifikasi ? "Terverifikasi" : "Menunggu"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusUmkmForm id={u.id} terverifikasi={Boolean(u.terverifikasi)} aktif={Boolean(u.aktif)} />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  {q ? "Tidak ada UMKM yang cocok." : "Belum ada UMKM terdaftar."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
