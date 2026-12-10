import Link from "next/link";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import Ikon from "@/components/Ikon";
import ToggleAktif from "./produk/ToggleAktif";
import GeserUrutan from "./produk/GeserUrutan";
import HapusProduk from "./produk/HapusProduk";

export const metadata = { title: "Produk Saya — Portal Supplier Kulakno" };
const PER = 10;

export default async function SupplierDashboard({ searchParams }) {
  const { akun } = await requireSupplier("/supplier");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.replace(/[%,()*\\]/g, " ").trim().slice(0, 60) : "";
  const hal = Math.max(1, parseInt(sp.halaman, 10) || 1);
  const db = supabaseAdmin();

  const { data: semua } = await db
    .from("produk")
    .select("id, aktif, sisa_slot")
    .eq("supplier_id", akun.id);

  const myIds = (semua ?? []).map((p) => p.id);
  let poMasukCount = 0;
  if (myIds.length > 0) {
    const { count: poCount } = await db
      .from("pesanan_po")
      .select("id", { count: "exact", head: true })
      .in("produk_id", myIds)
      .eq("status_dp", "sukses");
    poMasukCount = poCount ?? 0;
  }

  let query = db
    .from("produk")
    .select("id, nama, harga, sisa_slot, slot_total, aktif, batas_po, kategori:kategori_id(nama)", { count: "exact" })
    .eq("supplier_id", akun.id);
  if (q) query = query.ilike("nama", `%${q}%`);

  const dari = (hal - 1) * PER;
  const { data: items, count } = await query
    .order("urutan")
    .order("created_at", { ascending: false })
    .range(dari, dari + PER - 1);

  const total = semua?.length ?? 0;
  const aktifN = (semua ?? []).filter((p) => p.aktif).length;
  const nonaktifN = total - aktifN;
  const sisaSlot = (semua ?? []).filter((p) => p.aktif).reduce((s, p) => s + p.sisa_slot, 0);
  const totalHal = Math.max(1, Math.ceil((count || 0) / PER));
  const link = (n) => `/supplier?${new URLSearchParams({ ...(q ? { q } : {}), ...(n > 1 ? { halaman: n } : {}) })}`;

  const ringkasan = [
    { label: "Total produk", nilai: total, ket: `${aktifN} aktif · ${nonaktifN} nonaktif`, ikon: "paket" },
    { label: "Produk aktif", nilai: aktifN, ket: "Tampil di katalog", ikon: "centang" },
    { label: "Total sisa slot", nilai: sisaSlot, ket: "Dari produk aktif", ikon: "tag" },
    { label: "PO DP sukses", nilai: poMasukCount, ket: "Pesanan berjalan", ikon: "struk" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-700">Kelola penawaran grosir</p>
          <h1 className="mt-0.5 font-display text-2xl font-bold text-gray-900">Produk Saya</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/supplier/impor"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50"
          >
            <Ikon nama="unggah" className="h-4 w-4" />
            <span>Impor CSV</span>
          </Link>
          <Link
            href="/supplier/produk/baru"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <Ikon nama="tambah" className="h-4 w-4" />
            <span>Tambah Produk</span>
          </Link>
        </div>
      </div>

      {!akun.terverifikasi && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Akun Supplier Menunggu Verifikasi Admin</p>
          <p className="mt-1 text-xs leading-relaxed">
            Anda tetap dapat menambah, mengubah, atau mengimpor produk sebagai draf (nonaktif). Setelah Admin Kulakno memverifikasi akun Anda, produk dapat diaktifkan ke katalog publik.
          </p>
        </div>
      )}

      <section aria-label="Ringkasan supplier" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-gray-500">{r.label}</p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Ikon nama={r.ikon} className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">{r.nilai}</p>
            <p className="mt-0.5 text-xs text-gray-500">{r.ket}</p>
          </div>
        ))}
      </section>

      <section aria-label="Daftar produk supplier" className="space-y-3">
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Daftar Produk Anda</h2>
            <p className="text-xs text-gray-500">
              Menampilkan {items?.length ?? 0} dari {count ?? 0} produk
              {q ? ` untuk "${q}"` : ""}
            </p>
          </div>
          <form className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-60 sm:flex-initial">
              <Ikon nama="cari" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Cari nama produk..."
                className="min-h-10 w-full rounded-lg border border-gray-300 bg-white pr-3 pl-9 text-sm text-gray-900 focus:border-emerald-800"
              />
            </div>
            <button className="min-h-10 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50">
              Cari
            </button>
            {q && (
              <Link
                href="/supplier"
                className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
              >
                Reset
              </Link>
            )}
          </form>
        </div>

        {/* Kartu mobile */}
        <div className="space-y-3 md:hidden">
          {(items ?? []).map((p) => (
            <div key={p.id} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">{p.nama}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{p.kategori?.nama ?? "Tanpa kategori"}</p>
                </div>
                <ToggleAktif id={p.id} aktif={p.aktif} disabled={!akun.terverifikasi && !p.aktif} />
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-50 p-2.5 text-xs">
                <div>
                  <p className="text-gray-500">Harga / slot</p>
                  <p className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">{rupiah(p.harga)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Sisa slot</p>
                  <p className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">
                    {p.sisa_slot}/{p.slot_total}
                  </p>
                </div>
              </div>

              {p.batas_po && (
                <p className="text-xs text-gray-500">
                  Batas PO:{" "}
                  {new Date(p.batas_po).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  })}{" "}
                  WIB
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2.5">
                <GeserUrutan id={p.id} />
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/supplier/produk/${p.id}/ubah`}
                    className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    Ubah
                  </Link>
                  <Link
                    href={`/supplier/produk/${p.id}/varian`}
                    className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    Varian
                  </Link>
                  <HapusProduk id={p.id} nama={p.nama} />
                </div>
              </div>
            </div>
          ))}
          {(!items || items.length === 0) && (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
              {q ? "Produk tidak ditemukan." : "Belum ada produk. Klik Tambah Produk untuk mulai menawarkan stok PO."}
            </div>
          )}
        </div>

        {/* Tabel desktop */}
        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600">
              <tr>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Sisa Slot</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(items ?? []).map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.nama}</p>
                    {p.batas_po && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        Batas:{" "}
                        {new Date(p.batas_po).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Jakarta",
                        })}{" "}
                        WIB
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{p.kategori?.nama ?? "—"}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-gray-900">{rupiah(p.harga)}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-gray-700">
                    {p.sisa_slot}/{p.slot_total}
                  </td>
                  <td className="px-4 py-3">
                    <ToggleAktif id={p.id} aktif={p.aktif} disabled={!akun.terverifikasi && !p.aktif} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <GeserUrutan id={p.id} />
                      <Link
                        href={`/supplier/produk/${p.id}/ubah`}
                        className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                      >
                        Ubah
                      </Link>
                      <Link
                        href={`/supplier/produk/${p.id}/varian`}
                        className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                      >
                        Varian
                      </Link>
                      <HapusProduk id={p.id} nama={p.nama} />
                    </div>
                  </td>
                </tr>
              ))}
              {(!items || items.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                    {q ? "Produk tidak ditemukan." : "Belum ada produk. Klik Tambah Produk untuk mulai menawarkan stok PO."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalHal > 1 && (
          <nav className="flex items-center justify-between text-xs text-gray-600">
            <span>
              Halaman {hal} dari {totalHal}
            </span>
            <div className="flex gap-1.5">
              {hal > 1 && (
                <Link
                  href={link(hal - 1)}
                  className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Sebelumnya
                </Link>
              )}
              {hal < totalHal && (
                <Link
                  href={link(hal + 1)}
                  className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Berikutnya
                </Link>
              )}
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
