import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  CheckCircle2,
  ChevronDown,
  Package,
  PackageOpen,
  RotateCcw,
  Search,
} from 'lucide-react';
import { HeaderPublik } from '../components/HeaderPublik.tsx';
import { InfografisCaraPesan } from '../components/InfografisCaraPesan.tsx';
import { KartuProduk } from '../components/KartuProduk.tsx';
import { formatRupiah, hariIni, statusPo } from '../shared/hitung.ts';
import type { ProdukPublik } from '../shared/types.ts';

interface CatalogResponse {
  items: ProdukPublik[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  categories: string[];
}

const FAQ_ITEMS = [
  {
    q: 'Apakah ada batas minimal pembelian untuk ikut patungan?',
    a: 'Tidak ada batas minimal besar. Anda dapat memesan mulai dari 1 porsi saja sesuai kebutuhan stok mingguan kedai atau dapur, selama sisa kuota masih tersedia.',
  },
  {
    q: 'Bagaimana jika kuota belum penuh sampai tanggal batas PO?',
    a: 'Ketika tanggal batas PO berakhir, status paket otomatis ditutup. Tim Kulakno akan menghubungi peserta via WhatsApp untuk konfirmasi jadwal batch lanjutan atau pengembalian dana penuh.',
  },
  {
    q: 'Apakah saya harus membuat akun atau login terlebih dahulu?',
    a: 'Tidak perlu. Anda bisa langsung cek harga, hitung estimasi hemat, dan kirim pesanan terformat ke WhatsApp hanya dalam satu ketukan.',
  },
  {
    q: 'Usaha kuliner di area mana saja yang bisa ikut?',
    a: 'Layanan patungan bahan baku Kulakno difokuskan untuk pemilik kafe, warkop, restoran, warung makan, dan katering di wilayah Malang Raya.',
  },
];

export function KatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const qParam = searchParams.get('q') ?? '';
  const kategoriParam = searchParams.get('kategori') ?? '';
  const statusParam = searchParams.get('status') ?? '';
  const pageParam = Math.max(1, Number(searchParams.get('page') ?? 1) || 1);

  const [searchInput, setSearchInput] = useState(qParam);
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== qParam) {
        const next = new URLSearchParams(searchParams);
        if (searchInput.trim()) {
          next.set('q', searchInput.trim());
        } else {
          next.delete('q');
        }
        next.delete('page');
        setSearchParams(next, { replace: true });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, qParam, searchParams, setSearchParams]);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (qParam) qs.set('q', qParam);
      if (kategoriParam) qs.set('kategori', kategoriParam);
      if (statusParam) qs.set('status', statusParam);
      qs.set('page', String(pageParam));
      qs.set('limit', '8');

      const res = await fetch(`/api/produk?${qs.toString()}`);
      if (!res.ok) {
        throw new Error('Gagal memuat');
      }
      const json = (await res.json()) as CatalogResponse;
      setData(json);
    } catch {
      setError('Periksa koneksi Anda, lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [qParam, kategoriParam, statusParam, pageParam]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const handleKategoriChange = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set('kategori', val);
    else next.delete('kategori');
    next.delete('page');
    setSearchParams(next);
  };

  const handleStatusChange = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set('status', val);
    else next.delete('status');
    next.delete('page');
    setSearchParams(next);
  };

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
    const el = document.getElementById('katalog-patungan');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleReset = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasFilter = Boolean(qParam || kategoriParam || statusParam);
  const today = hariIni();
  const openPackagesCount = (data?.items ?? []).filter(
    (item) => statusPo(item, today) === 'dibuka'
  ).length;

  const comparisonItems = (data?.items ?? [])
    .filter(
      (item) =>
        item.harga_eceran_normal !== null &&
        item.harga_eceran_normal > item.harga_grosir
    )
    .slice(0, 4);

  const avgDiscountPercent =
    comparisonItems.length > 0
      ? Math.round(
          comparisonItems.reduce((acc, item) => {
            const eceran = item.harga_eceran_normal ?? item.harga_grosir;
            return acc + ((eceran - item.harga_grosir) / eceran) * 100;
          }, 0) / comparisonItems.length
        )
      : 18;

  return (
    <div className="min-h-screen flex flex-col bg-kertas">
      <HeaderPublik />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="bg-putih border-b border-garis">
          <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 md:py-14 space-y-8 md:space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                <p className="text-sm font-bold text-perunggu-800">
                  Patungan Bahan Baku UMKM · Malang Raya
                </p>

                <h1 className="text-[28px] sm:text-[36px] lg:text-[44px] leading-[1.12] tracking-tight font-extrabold text-primer-900 text-balance max-w-2xl">
                  Potong biaya modal bahan baku ke harga grosir, tanpa harus beli sekarton besar
                </h1>

                <p className="text-base md:text-[17px] text-teks-redup leading-relaxed max-w-xl">
                  Kafe, warkop, restoran, dan katering di Malang Raya patungan memenuhi satu kuota grosir untuk cup, biji kopi, susu, gula aren, hingga minyak goreng. Ambil sesuai kebutuhan harian, tetap nikmati margin lebih sehat.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#katalog-patungan"
                    className="min-h-[48px] px-6 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <span>Ambil Kuota Sekarang</span>
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </a>

                  <a
                    href="#cara-pesan"
                    className="min-h-[48px] px-4 rounded-[10px] border border-primer-700 bg-putih hover:bg-primer-100 text-primer-700 text-base font-bold inline-flex items-center justify-center whitespace-nowrap transition-colors"
                  >
                    Lihat Alur Pesan
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full min-h-[240px] rounded-[12px] border border-garis overflow-hidden bg-primer-100">
                  {heroImgFailed ? (
                    <div className="w-full h-full aspect-[4/3] flex flex-col items-center justify-center gap-2 text-primer-700 p-6 text-center">
                      <Package className="w-10 h-10 opacity-75" aria-hidden="true" />
                      <span className="text-sm font-bold">
                        Bahan Baku Patungan UMKM Malang Raya
                      </span>
                    </div>
                  ) : (
                    <img
                      src="/src/assets/images/hero_kulakno_umkm_1796303297981.jpg"
                      alt="Persiapan bahan baku kafe dan usaha kuliner UMKM di Malang"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full aspect-[4/3] lg:aspect-auto object-cover"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Factual Value Strip */}
            <div className="pt-6 border-t border-jejak grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-8">
              <div className="space-y-1">
                <p className="text-2xl font-extrabold text-perunggu-800 tabular-nums">
                  Hemat ~{avgDiscountPercent}%
                </p>
                <p className="text-sm font-bold text-teks">Lebih murah dari belanja eceran</p>
                <p className="text-xs text-teks-redup">
                  Selisih langsung terlihat di kalkulator sebelum Anda memesan.
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-extrabold text-primer-700 tabular-nums">
                  {loading ? '—' : `${openPackagesCount} Paket Dibuka`}
                </p>
                <p className="text-sm font-bold text-teks">Kuota batch minggu berjalan</p>
                <p className="text-xs text-teks-redup">
                  Pantau sisa slot terisi dan tanggal tutup PO secara transparan.
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-extrabold text-primer-700 tabular-nums">
                  Mulai 1 Porsi
                </p>
                <p className="text-sm font-bold text-teks">Modal kerja tidak mengendap</p>
                <p className="text-xs text-teks-redup">
                  Ambil stok secukupnya untuk operasional harian tanpa menumpuk gudang.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. INFOGRAFIS STEP BY STEP CARA PESAN */}
        <InfografisCaraPesan />

        {/* 3. KATALOG PATUNGAN INTERAKTIF */}
        <section
          id="katalog-patungan"
          className="max-w-[1120px] mx-auto px-4 md:px-6 py-10 md:py-14 space-y-6 scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-perunggu-800">
                Katalog Batch Berjalan
              </p>
              <h2 className="text-[24px] md:text-[30px] leading-tight font-extrabold text-primer-900">
                Pilih Paket Bahan Baku yang Sedang Dibuka
              </h2>
            </div>
            <p className="text-sm text-teks-redup">
              Ketuk kartu produk untuk simulasi porsi dan pesan lewat WhatsApp.
            </p>
          </div>

          {/* Pencarian & Filter */}
          <div
            role="search"
            aria-label="Pencarian dan filter katalog"
            className="bg-putih border border-garis rounded-[12px] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5">
                <label htmlFor="cari-produk" className="block text-xs font-bold text-teks mb-1.5">
                  Cari bahan baku
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-teks-redup absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="cari-produk"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Contoh: cup plastik, kopi, gula aren..."
                    className="w-full h-11 pl-10 pr-3 rounded-[10px] border border-garis bg-putih text-sm text-teks placeholder:text-teks-redup/70 focus:outline-none focus:ring-2 focus:ring-primer-700"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="filter-kategori" className="block text-xs font-bold text-teks mb-1.5">
                  Kategori
                </label>
                <select
                  id="filter-kategori"
                  value={kategoriParam}
                  onChange={(e) => handleKategoriChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-sm text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                >
                  <option value="">Semua Kategori</option>
                  {(data?.categories ?? []).map((kat) => (
                    <option key={kat} value={kat}>
                      {kat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="filter-status" className="block text-xs font-bold text-teks mb-1.5">
                  Status PO
                </label>
                <select
                  id="filter-status"
                  value={statusParam}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-sm text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                >
                  <option value="">Semua Status</option>
                  <option value="dibuka">Dibuka</option>
                  <option value="penuh_ditutup">Penuh / Ditutup</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!hasFilter}
                  className="w-full min-h-[44px] px-3 rounded-[10px] border border-garis text-sm font-bold text-teks hover:bg-kertas disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* Grid Katalog */}
          {loading ? (
            <div
              aria-label="Memuat paket patungan"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-putih border border-garis rounded-[12px] overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-jejak" />
                  <div className="p-4 space-y-3">
                    <div className="flex justify-between">
                      <div className="h-4 w-20 bg-jejak rounded" />
                      <div className="h-5 w-16 bg-jejak rounded-full" />
                    </div>
                    <div className="h-5 w-4/5 bg-jejak rounded" />
                    <div className="h-4 w-1/2 bg-jejak rounded" />
                    <div className="h-7 w-1/3 bg-jejak rounded" />
                    <div className="h-2.5 w-full bg-jejak rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
              <h3 className="text-lg font-bold text-primer-900">Gagal memuat data</h3>
              <p className="text-sm text-teks-redup">{error}</p>
              <div>
                <button
                  type="button"
                  onClick={fetchCatalog}
                  className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer"
                >
                  Muat ulang
                </button>
              </div>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primer-100 text-primer-700 inline-flex items-center justify-center mx-auto">
                <PackageOpen className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-primer-900">
                Belum ada paket patungan tersedia
              </h3>
              <p className="text-sm text-teks-redup max-w-md mx-auto">
                {hasFilter
                  ? 'Tidak ada paket yang cocok dengan kata kunci atau filter yang Anda pilih.'
                  : 'Paket patungan periode berikutnya sedang disiapkan.'}
              </p>
              {hasFilter && (
                <div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-[44px] px-5 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-sm font-bold transition-colors cursor-pointer"
                  >
                    Reset filter
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-sm text-teks-redup">
                <span className="tabular-nums">
                  Menampilkan {data.items.length} dari {data.total} paket patungan
                </span>
                {data.totalPages > 1 && (
                  <span className="tabular-nums">
                    Halaman {data.page} dari {data.totalPages}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {data.items.map((item) => (
                  <KartuProduk key={item.id} produk={item} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <nav
                  aria-label="Paginasi katalog"
                  className="flex items-center justify-center gap-2 pt-2"
                >
                  <button
                    type="button"
                    disabled={data.page <= 1}
                    onClick={() => handlePageChange(data.page - 1)}
                    className="min-h-[44px] px-4 rounded-[10px] border border-garis bg-putih text-sm font-bold text-teks hover:bg-primer-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Sebelumnya
                  </button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: data.totalPages }).map((_, idx) => {
                      const pNum = idx + 1;
                      const active = pNum === data.page;
                      return (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => handlePageChange(pNum)}
                          aria-current={active ? 'page' : undefined}
                          className={`min-h-[44px] min-w-[44px] rounded-[10px] text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-primer-700 text-putih'
                              : 'border border-garis bg-putih text-teks hover:bg-primer-100'
                          }`}
                        >
                          {pNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={data.page >= data.totalPages}
                    onClick={() => handlePageChange(data.page + 1)}
                    className="min-h-[44px] px-4 rounded-[10px] border border-garis bg-putih text-sm font-bold text-teks hover:bg-primer-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Berikutnya
                  </button>
                </nav>
              )}
            </>
          )}
        </section>

        {/* 4. KENAPA PATUNGAN + SIMULASI HEMAT NYATA */}
        <section
          id="perbandingan"
          className="bg-putih border-y border-garis scroll-mt-20"
        >
          <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-12 md:py-16 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 bg-primer-900 text-putih rounded-[12px] p-6 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <p className="text-xs font-bold text-perunggu-100">
                    Keuntungan Bagi Pemilik Usaha
                  </p>
                  <h2 className="text-2xl font-extrabold leading-snug">
                    Uang modal tetap berputar, HPP minuman &amp; makanan turun
                  </h2>
                  <p className="text-sm text-primer-100 leading-relaxed">
                    Jangan biarkan kas usaha habis hanya untuk mengejar minimal order pabrik. Lewat Kulakno, kuota grosir dibagi rata antar pelaku UMKM Malang Raya.
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-primer-100 border-t border-primer-700 pt-4">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-perunggu-100" aria-hidden="true" />
                    <span>Tidak perlu sewa gudang tambahan untuk menyimpan puluhan dus.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-perunggu-100" aria-hidden="true" />
                    <span>Bisa dicoba 1 porsi dulu sebelum menambah porsi di batch berikutnya.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-perunggu-100" aria-hidden="true" />
                    <span>Semua perhitungan total dan estimasi hemat terbuka sebelum pesan.</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7 space-y-4 flex flex-col justify-center">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-perunggu-800">
                    Simulasi Penghematan Biaya Belanja
                  </p>
                  <h3 className="text-[22px] font-extrabold text-primer-900">
                    Selisih belanja eceran vs patungan 5 porsi
                  </h3>
                  <p className="text-sm text-teks-redup">
                    Dihitung langsung dari harga paket yang sedang tayang di katalog saat ini.
                  </p>
                </div>

                {comparisonItems.length > 0 && (
                  <div className="bg-kertas border border-garis rounded-[12px] overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[540px]">
                      <thead>
                        <tr className="border-b border-garis bg-putih text-xs font-bold text-teks-redup">
                          <th className="py-3 px-4">Bahan Baku</th>
                          <th className="py-3 px-4">Eceran</th>
                          <th className="py-3 px-4">Patungan</th>
                          <th className="py-3 px-4">Hemat (5 Porsi)</th>
                          <th className="py-3 px-4 text-right">Detail</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-jejak text-sm bg-putih">
                        {comparisonItems.map((item) => {
                          const hemat5 =
                            ((item.harga_eceran_normal ?? item.harga_grosir) -
                              item.harga_grosir) *
                            5;
                          return (
                            <tr key={item.id} className="hover:bg-kertas/50">
                              <td className="py-3 px-4">
                                <div className="font-bold text-teks">{item.nama_produk}</div>
                                <div className="text-xs text-teks-redup">{item.satuan_porsi}</div>
                              </td>
                              <td className="py-3 px-4 text-teks-redup line-through tabular-nums">
                                {formatRupiah(item.harga_eceran_normal ?? item.harga_grosir)}
                              </td>
                              <td className="py-3 px-4 font-extrabold text-primer-700 tabular-nums">
                                {formatRupiah(item.harga_grosir)}
                              </td>
                              <td className="py-3 px-4">
                                <span className="inline-block rounded-[8px] bg-perunggu-100 text-perunggu-800 px-2.5 py-1 text-xs font-extrabold tabular-nums">
                                  +{formatRupiah(hemat5)}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <Link
                                  to={`/produk/${item.id}`}
                                  className="inline-flex items-center justify-center min-h-[40px] px-3 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-xs font-bold whitespace-nowrap transition-colors"
                                >
                                  Hitung
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. PERTANYAAN UMUM (FAQ) */}
        <section
          id="faq"
          className="max-w-[1120px] mx-auto px-4 md:px-6 py-10 md:py-14 space-y-5 scroll-mt-20"
        >
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-bold text-perunggu-800">Informasi Praktis</p>
            <h2 className="text-[22px] md:text-[28px] leading-tight font-extrabold text-primer-900">
              Pertanyaan yang sering ditanyakan pemilik usaha
            </h2>
          </div>

          <div className="bg-putih border border-garis rounded-[12px] divide-y divide-jejak">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[52px] px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-kertas/60 transition-colors cursor-pointer"
                  >
                    <span className="text-base font-bold text-teks">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-primer-700 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-teks-redup leading-relaxed max-w-3xl">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. CLOSING CTA BAND */}
        <section className="max-w-[1120px] mx-auto px-4 md:px-6 pb-12">
          <div className="bg-primer-700 text-putih rounded-[12px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-xl md:text-2xl font-extrabold leading-snug">
                Amankan kuota bahan baku harga grosir sebelum batch minggu ini penuh
              </h2>
              <p className="text-sm text-primer-100 leading-relaxed">
                Cek sisa porsi yang masih tersedia dan kirim pesanan langsung lewat WhatsApp dalam hitungan detik.
              </p>
            </div>
            <a
              href="#katalog-patungan"
              className="min-h-[48px] px-6 rounded-[10px] bg-putih text-primer-900 hover:bg-primer-100 text-sm font-extrabold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
            >
              Ambil Kuota Sekarang
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-garis bg-putih mt-auto">
        <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-teks-redup">
          <div className="space-y-1">
            <p className="font-extrabold text-primer-700 text-base">Kulakno</p>
            <p>Katalog patungan bahan baku UMKM Malang Raya · Data produk saat ini bersifat simulasi</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <a href="/#katalog-patungan" className="hover:text-primer-700">
              Katalog Paket
            </a>
            <a href="/#cara-pesan" className="hover:text-primer-700">
              Cara Pesan
            </a>
            <a href="/#perbandingan" className="hover:text-primer-700">
              Simulasi Hemat
            </a>
            <a href="/#faq" className="hover:text-primer-700">
              Pertanyaan
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
