"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppState";
import Ikon from "@/components/Ikon";

const CHIP_LABEL = [
  { key: "label", val: "baru", text: "Baru" },
  { key: "label", val: "terlaris", text: "Terlaris" },
  { key: "label", val: "hemat", text: "Hemat Grosir" },
  { key: "label", val: "favorit", text: "Favorit" },
  { key: "po", val: "buka", text: "PO Aktif" },
  { key: "po", val: "segera", text: "Segera Tutup" },
  { key: "po", val: "panjang", text: "PO Lama" },
];

// US-11 filter + US-15 urutan. Semua parameter di URL; mengubah filter otomatis kembali ke halaman 1
export default function FilterBar({
  kategori = [],
  q = "",
  aktif = "",
  urut = "",
  po = "",
  label = "",
  total = null,
  tampilCount = null,
  aksi = "/katalog",
  sembunyiKategori = false,
}) {
  const router = useRouter();
  const { fav } = useApp();
  const [kata, setKata] = useState(q);
  const jumlahFilterLanjutan = [(!sembunyiKategori && aktif) ? aktif : "", po, urut].filter(Boolean).length;
  const [bukaFilter, setBukaFilter] = useState(jumlahFilterLanjutan > 0);

  const adaFilter = Boolean(q || (!sembunyiKategori && aktif) || urut || po || label);

  function navigasi(next) {
    const sp = new URLSearchParams();
    const nilaiQ = next.q !== undefined ? next.q : kata;
    const nilaiKat = next.kategori !== undefined ? next.kategori : aktif;
    const nilaiPo = next.po !== undefined ? next.po : po;
    const nilaiLabel = next.label !== undefined ? next.label : label;
    const nilaiUrut = next.urut !== undefined ? next.urut : urut;

    if (nilaiQ && nilaiQ.trim()) sp.set("q", nilaiQ.trim());
    if (!sembunyiKategori && nilaiKat) sp.set("kategori", nilaiKat);
    if (nilaiPo) sp.set("po", nilaiPo);
    if (nilaiLabel) sp.set("label", nilaiLabel);
    if (nilaiLabel === "favorit") sp.set("ids", fav.join(","));
    if (nilaiUrut) sp.set("urut", nilaiUrut);

    const qs = sp.toString();
    router.push(qs ? `${aksi}?${qs}` : aksi);
  }

  function onSubmit(e) {
    e.preventDefault();
    navigasi({ q: kata });
  }

  function toggleChip(key, val) {
    if (key === "label") {
      const nextLabel = label === val ? "" : val;
      navigasi({ label: nextLabel });
    } else if (key === "po") {
      const nextPo = po === val ? "" : val;
      navigasi({ po: nextPo });
    }
  }

  return (
    <div className="mb-5 space-y-3">
      {/* Baris pencarian + tombol toggle filter di mobile */}
      <form onSubmit={onSubmit} action={aksi} className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Ikon nama="cari" className="h-4 w-4" />
          </span>
          <input
            name="q"
            type="search"
            value={kata}
            onChange={(e) => setKata(e.target.value)}
            placeholder="Cari bahan baku / kemasan..."
            aria-label="Cari produk"
            className="min-h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-800"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-10 shrink-0 items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          Cari
        </button>
        <button
          type="button"
          onClick={() => setBukaFilter((b) => !b)}
          aria-expanded={bukaFilter}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 sm:hidden"
        >
          <Ikon nama="pengaturan" className="h-4 w-4" />
          {jumlahFilterLanjutan > 0 && (
            <span className="rounded-full bg-emerald-600 px-1.5 font-mono text-[11px] leading-4 text-white">
              {jumlahFilterLanjutan}
            </span>
          )}
        </button>
      </form>

      {/* Strip chip cepat (Baru, Terlaris, Hemat Grosir, Favorit, Masa PO) */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
        <button
          type="button"
          onClick={() => {
            setKata("");
            router.push(aksi);
          }}
          className={`inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
            !adaFilter
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
          }`}
        >
          Semua
        </button>

        {CHIP_LABEL.map((c) => {
          const isAktif = c.key === "label" ? label === c.val : po === c.val;
          const teks =
            c.val === "favorit" && fav.length > 0 ? `${c.text} (${fav.length})` : c.text;
          return (
            <button
              key={`${c.key}-${c.val}`}
              type="button"
              onClick={() => toggleChip(c.key, c.val)}
              aria-pressed={isAktif}
              className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                isAktif
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {c.val === "favorit" && (
                <Ikon nama="hati" isi={isAktif} className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{teks}</span>
            </button>
          );
        })}
      </div>

      {/* Filter lanjutan: Kategori, Masa PO, Urutkan */}
      <div
        className={`${bukaFilter ? "grid" : "hidden"} grid-cols-1 gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:grid sm:border-0 sm:bg-transparent sm:p-0 ${
          sembunyiKategori ? "sm:grid-cols-2" : "sm:grid-cols-3"
        }`}
      >
        {!sembunyiKategori && (
          <label className="block text-xs font-medium text-gray-600">
            <span className="mb-1 block sm:sr-only">Kategori</span>
            <select
              name="kategori"
              value={aktif}
              onChange={(e) => navigasi({ kategori: e.target.value })}
              aria-label="Kategori"
              className="min-h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-emerald-800"
            >
              <option value="">Semua kategori</option>
              {kategori.map((k) => (
                <option key={k.id} value={k.slug}>
                  {k.nama}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block text-xs font-medium text-gray-600">
          <span className="mb-1 block sm:sr-only">Lama Masa PO</span>
          <select
            name="po"
            value={po}
            onChange={(e) => navigasi({ po: e.target.value })}
            aria-label="Filter masa PO"
            className="min-h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-emerald-800"
          >
            <option value="">Semua masa PO</option>
            <option value="buka">PO aktif &amp; tersedia</option>
            <option value="segera">Segera tutup (≤ 2 hari)</option>
            <option value="minggu">Berakhir minggu ini (≤ 7 hari)</option>
            <option value="panjang">Masa PO lama (&gt; 3 hari / fleksibel)</option>
            <option value="tutup">PO sudah ditutup</option>
          </select>
        </label>

        <label className="block text-xs font-medium text-gray-600">
          <span className="mb-1 block sm:sr-only">Urutkan</span>
          <select
            name="urut"
            value={urut}
            onChange={(e) => navigasi({ urut: e.target.value })}
            aria-label="Urutkan"
            className="min-h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-emerald-800"
          >
            <option value="">Urutan pilihan Kulakno</option>
            <option value="terbaru">Terbaru</option>
            <option value="terlaris">Terlaris (slot terisi terbanyak)</option>
            <option value="po_terlama">Masa PO terlama</option>
            <option value="po_segera">PO berakhir paling cepat</option>
            <option value="termurah">Harga termurah</option>
            <option value="termahal">Harga termahal</option>
          </select>
        </label>
      </div>

      {/* Ringkasan hasil + tombol reset */}
      {(total !== null || adaFilter) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          {total !== null ? (
            <p>
              Menampilkan{" "}
              <span className="font-mono font-semibold tabular-nums text-gray-800">
                {tampilCount ?? total}
              </span>{" "}
              dari{" "}
              <span className="font-mono font-semibold tabular-nums text-gray-800">{total}</span>{" "}
              produk
            </p>
          ) : (
            <span />
          )}

          {adaFilter && (
            <Link
              href={aksi}
              onClick={() => setKata("")}
              className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
            >
              <Ikon nama="silang" className="h-3.5 w-3.5" />
              <span>Reset semua filter</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
