import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import Ikon from "@/components/Ikon";
import HapusProduk from "./produk/HapusProduk";
import ToggleAktif from "./produk/ToggleAktif";
import GeserUrutan from "./produk/GeserUrutan";

export const metadata = { title: "Dashboard Admin — Kulakno" };
const PER = 10;

export default async function AdminDashboard({ searchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.replace(/[%,()*\\]/g, " ").trim().slice(0, 60) : "";
  const hal = Math.max(1, parseInt(sp.halaman, 10) || 1);
  const db = supabaseAdmin();

  const [
    { data: semuaProduk },
    { data: kategori },
    { data: pesananSukses },
    { data: listUmkm, error: umkmErr },
    { data: listSupplier, error: supErr },
    { data: topKlik },
  ] = await Promise.all([
    db.from("produk").select("kategori_id, aktif, sisa_slot"),
    db.from("kategori").select("id, nama").order("nama"),
    db.from("pesanan_po").select("id, status_kirim, cod_lunas").eq("status_dp", "sukses"),
    db.from("umkm_akun").select("id, terverifikasi, aktif"),
    db.from("supplier_akun").select("id, terverifikasi, aktif"),
    db.rpc("top_produk_klik", { n: 5 }),
  ]);

  let umkmPending = 0;
  let umkmTotal = 0;
  if (!umkmErr && listUmkm) {
    umkmTotal = listUmkm.length;
    umkmPending = listUmkm.filter((u) => u.terverifikasi === false && u.aktif !== false).length;
  } else {
    const { count: cUmkm } = await db.from("umkm_akun").select("id", { count: "exact", head: true });
    umkmTotal = cUmkm ?? 0;
  }

  let supplierTotal = 0;
  let supplierPending = 0;
  if (!supErr && listSupplier) {
    supplierTotal = listSupplier.length;
    supplierPending = listSupplier.filter((s) => !s.terverifikasi && s.aktif).length;
  }

  const poList = pesananSukses ?? [];
  const poSiapKirim = poList.filter((p) => !p.cod_lunas && p.status_kirim !== "dikirim" && p.status_kirim !== "diterima").length;
  const poDikirim = poList.filter((p) => !p.cod_lunas && p.status_kirim === "dikirim").length;

  const totalProduk = semuaProduk?.length ?? 0;
  const aktifN = (semuaProduk ?? []).filter((p) => p.aktif).length;
  const perKat = (kategori ?? []).map((k) => ({
    nama: k.nama,
    n: (semuaProduk ?? []).filter((p) => p.kategori_id === k.id).length,
  }));

  let query = db
    .from("produk")
    .select("id, nama, harga, sisa_slot, slot_total, aktif, supplier, batas_po, kategori:kategori_id(nama)", { count: "exact" });
  if (q) query = query.ilike("nama", `%${q}%`);
  const dari = (hal - 1) * PER;
  const { data: items, count } = await query
    .order("urutan")
    .order("created_at", { ascending: false })
    .range(dari, dari + PER - 1);
  const totalHal = Math.max(1, Math.ceil((count || 0) / PER));
  const link = (n) => `/admin?${new URLSearchParams({ ...(q ? { q } : {}), ...(n > 1 ? { halaman: n } : {}) })}`;

  const ringkasan = [
    { label: "PO DP Sukses", nilai: poList.length, ket: `${poSiapKirim} siap diproses`, ikon: "struk", href: "/admin/pesanan" },
    { label: "Sedang Dikirim", nilai: poDikirim, ket: "Menunggu scan COD", ikon: "paket", href: "/admin/pesanan?status=sukses" },
    { label: "Mitra UMKM", nilai: umkmTotal, ket: `${umkmPending} menunggu verifikasi`, ikon: "tim", href: "/admin/umkm" },
    { label: "Mitra Supplier", nilai: supplierTotal, ket: `${supplierPending} menunggu verifikasi`, ikon: "toko", href: "/admin/supplier" },
  ];

  return (
    <div className="space-y-6">
      {/* Header halaman + aksi utama Admin */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-700">Pusat kendali buying group</p>
          <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Dashboard &amp; Moderasi</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/umkm"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50"
          >
            <Ikon nama="user" className="h-4 w-4" />
            <span>Verifikasi UMKM{umkmPending > 0 ? ` (${umkmPending})` : ""}</span>
          </Link>
          <Link
            href="/admin/supplier"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50"
          >
            <Ikon nama="toko" className="h-4 w-4" />
            <span>Verifikasi Supplier{supplierPending > 0 ? ` (${supplierPending})` : ""}</span>
          </Link>
          <Link
            href="/admin/po-supplier"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50"
          >
            <Ikon nama="uang" className="h-4 w-4" />
            <span>PO &amp; Bayar Supplier</span>
          </Link>
          <Link
            href="/admin/pesanan"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <Ikon nama="struk" className="h-4 w-4" />
            <span>Kelola &amp; Kirim PO</span>
          </Link>
        </div>
      </div>

      {/* Kartu ringkasan KPI */}
      <section aria-label="Ringkasan statistik" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <Link
            key={r.label}
            href={r.href}
            className="rounded-xl border border-gray-200 bg-white p-3.5 transition-colors hover:bg-gray-50 sm:p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-gray-500">{r.label}</p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Ikon nama={r.ikon} className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">{r.nilai}</p>
            <p className="mt-0.5 text-xs text-gray-500">{r.ket}</p>
          </Link>
        ))}
      </section>

      {/* Wawasan kategori & produk terlaris */}
      <section aria-label="Wawasan katalog" className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-gray-900">Per kategori ({aktifN}/{totalProduk} aktif)</h2>
            <Link href="/admin/kategori" className="text-xs font-medium text-emerald-700 hover:underline">
              Kelola kategori
            </Link>
          </div>
          {perKat.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada kategori.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {perKat.map((k) => (
                <span
                  key={k.nama}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-700"
                >
                  <span>{k.nama}</span>
                  <span className="font-mono font-semibold tabular-nums text-gray-900">{k.n}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-gray-900">Paling diminati</h2>
            <span className="text-xs text-gray-500">Klik chat WhatsApp</span>
          </div>
          {(topKlik ?? []).length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada data klik.</p>
          ) : (
            <ol className="divide-y divide-gray-200">
              {topKlik.map((t, idx) => (
                <li key={t.produk_id} className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 font-mono text-xs font-semibold tabular-nums text-emerald-700">
                      {idx + 1}
                    </span>
                    <span className="truncate font-medium text-gray-800">{t.nama}</span>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-gray-600">
                    {t.jumlah} klik
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* Moderasi daftar produk supplier */}
      <section aria-label="Moderasi produk kulakan" className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Moderasi Produk Supplier</h2>
            <p className="text-xs text-gray-500">
              Input dan ubah produk dikelola oleh masing-masing Supplier di Portal Supplier. Admin mengatur tayangan dan urutan katalog.
            </p>
          </div>
          <p className="shrink-0 text-xs text-gray-500">
            Menampilkan <span className="font-mono font-medium tabular-nums text-gray-700">{(items ?? []).length}</span> dari{" "}
            <span className="font-mono font-medium tabular-nums text-gray-700">{count ?? 0}</span> produk
          </p>
        </div>

        <form className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400">
              <Ikon nama="cari" className="h-4 w-4" />
            </span>
            <input
              name="q"
              defaultValue={q}
              placeholder="Cari nama produk..."
              aria-label="Cari nama produk"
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
                href="/admin"
                className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50"
              >
                Reset
              </Link>
            )}
          </div>
        </form>

        {/* Tampilan kartu untuk mobile */}
        <div className="space-y-3 md:hidden">
          {(items ?? []).map((p) => (
            <article key={p.id} className="space-y-3 rounded-xl border border-gray-200 bg-white p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-gray-900">{p.nama}</h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {p.kategori?.nama ?? "Tanpa kategori"}
                    {p.batas_po &&
                      ` · Batas: ${new Date(p.batas_po).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Jakarta",
                      })} WIB`}
                  </p>
                </div>
                <ToggleAktif id={p.id} aktif={p.aktif} />
              </div>

              <dl className="grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2.5 text-xs">
                <div>
                  <dt className="text-gray-500">Harga/slot</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-emerald-700">{rupiah(p.harga)}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Sisa slot</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">
                    {p.sisa_slot}/{p.slot_total}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-gray-500">Supplier</dt>
                  <dd className="mt-0.5 truncate font-medium text-gray-800">{p.supplier || "-"}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-2.5">
                <GeserUrutan id={p.id} />
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/admin/produk/${p.id}`}
                    className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50"
                  >
                    Lihat
                  </Link>
                  <HapusProduk id={p.id} nama={p.nama} />
                </div>
              </div>
            </article>
          ))}
          {(items ?? []).length === 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
              {q ? "Tidak ada produk yang cocok." : "Belum ada produk."}
            </div>
          )}
        </div>

        {/* Tampilan tabel untuk tablet/desktop */}
        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-3 py-3">Kategori</th>
                <th className="px-3 py-3">Harga/slot</th>
                <th className="px-3 py-3">Slot</th>
                <th className="px-3 py-3">Supplier</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Urutan</th>
                <th className="px-4 py-3 text-right">Moderasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {(items ?? []).map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.nama}</p>
                    {p.batas_po && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        Batas:{" "}
                        {new Date(p.batas_po).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Jakarta",
                        })}{" "}
                        WIB
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3 text-gray-600">{p.kategori?.nama ?? "-"}</td>
                  <td className="px-3 py-3 font-mono font-medium tabular-nums text-gray-900">{rupiah(p.harga)}</td>
                  <td className="px-3 py-3 font-mono tabular-nums text-gray-700">
                    {p.sisa_slot}/{p.slot_total}
                  </td>
                  <td className="px-3 py-3 text-gray-600">{p.supplier || "-"}</td>
                  <td className="px-3 py-3">
                    <ToggleAktif id={p.id} aktif={p.aktif} />
                  </td>
                  <td className="px-3 py-3">
                    <GeserUrutan id={p.id} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link
                        href={`/admin/produk/${p.id}`}
                        className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50"
                      >
                        Lihat
                      </Link>
                      <HapusProduk id={p.id} nama={p.nama} />
                    </div>
                  </td>
                </tr>
              ))}
              {(items ?? []).length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    {q ? "Tidak ada produk yang cocok." : "Belum ada produk."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginasi */}
        {totalHal > 1 && (
          <div className="flex items-center justify-between gap-2 pt-1 text-sm sm:justify-center sm:gap-4">
            {hal > 1 ? (
              <Link
                href={link(hal - 1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-800 transition-colors hover:bg-gray-50"
              >
                <Ikon nama="kiri" className="h-4 w-4" />
                <span>Sebelumnya</span>
              </Link>
            ) : (
              <span className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-400">
                <Ikon nama="kiri" className="h-4 w-4" />
                <span>Sebelumnya</span>
              </span>
            )}
            <span className="font-mono text-xs tabular-nums text-gray-600">
              Hal {Math.min(hal, totalHal)} / {totalHal}
            </span>
            {hal < totalHal ? (
              <Link
                href={link(hal + 1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-800 transition-colors hover:bg-gray-50"
              >
                <span>Berikutnya</span>
                <Ikon nama="kanan" className="h-4 w-4" />
              </Link>
            ) : (
              <span className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-400">
                <span>Berikutnya</span>
                <Ikon nama="kanan" className="h-4 w-4" />
              </span>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
