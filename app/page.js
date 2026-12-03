import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowDown, CheckCircle2, PackageOpen } from 'lucide-react';
import { HeaderPublik } from '../components/HeaderPublik';
import { FooterPublik } from '../components/FooterPublik';
import { InfografisCaraPesan } from '../components/InfografisCaraPesan';
import { PencarianFilter } from '../components/PencarianFilter';
import { KartuProduk } from '../components/KartuProduk';
import { Paginasi } from '../components/Paginasi';
import { FaqInteraktif } from '../components/FaqInteraktif';
import { KOLOM_PUBLIK, isSupabaseTerkonfigurasi, klienPublik } from '../lib/supabase/publik';
import { DATA_CONTOH } from '../lib/data-contoh';
import { formatRupiah, hariIni, statusPo } from '../lib/hitung';

export const dynamic = 'force-dynamic';

const LIMIT_PER_HALAMAN = 8;

export default async function KatalogPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const kategori = typeof sp.kategori === 'string' ? sp.kategori.trim() : '';
  const status = typeof sp.status === 'string' ? sp.status.trim() : '';
  const pageRaw = Number(typeof sp.page === 'string' ? sp.page : 1);
  const currentPage = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  let allProducts = [];
  let loadError = false;
  const memakaiDataContoh = !isSupabaseTerkonfigurasi();

  if (memakaiDataContoh) {
    allProducts = DATA_CONTOH;
  } else {
    try {
      const supabase = klienPublik();
      const { data, error } = await supabase
        .from('produk')
        .select(KOLOM_PUBLIK)
        .eq('status_aktif', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Gagal mengambil produk publik:', error.message);
        loadError = true;
      } else {
        allProducts = Array.isArray(data) ? data : [];
      }
    } catch (err) {
      console.warn('Kesalahan klien publik:', err?.message || err);
      loadError = true;
    }
  }

  const today = hariIni();
  const categories = Array.from(
    new Set(allProducts.map((item) => item.kategori).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'id'));

  const qLower = q.toLowerCase();
  const filtered = allProducts.filter((item) => {
    if (qLower) {
      const matchNama = String(item.nama_produk || '').toLowerCase().includes(qLower);
      const matchKode = String(item.kode_produk || '').toLowerCase().includes(qLower);
      const matchKat = String(item.kategori || '').toLowerCase().includes(qLower);
      if (!matchNama && !matchKode && !matchKat) return false;
    }
    if (kategori && item.kategori !== kategori) {
      return false;
    }
    if (status) {
      const po = statusPo(item, today);
      if (status === 'dibuka' && po !== 'dibuka') return false;
      if (status === 'penuh_ditutup' && po === 'dibuka') return false;
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT_PER_HALAMAN));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * LIMIT_PER_HALAMAN;
  const items = filtered.slice(startIdx, startIdx + LIMIT_PER_HALAMAN);

  const openPackagesCount = allProducts.filter(
    (item) => statusPo(item, today) === 'dibuka'
  ).length;

  const comparisonItems = allProducts
    .filter(
      (item) =>
        item.harga_eceran_normal !== null &&
        item.harga_eceran_normal !== undefined &&
        Number(item.harga_eceran_normal) > Number(item.harga_grosir)
    )
    .slice(0, 4);

  const avgDiscountPercent =
    comparisonItems.length > 0
      ? Math.round(
          comparisonItems.reduce((acc, item) => {
            const eceran = Number(item.harga_eceran_normal || item.harga_grosir);
            return acc + ((eceran - Number(item.harga_grosir)) / eceran) * 100;
          }, 0) / comparisonItems.length
        )
      : 18;

  const hasFilter = Boolean(q || kategori || status);
  const backQueryParams = new URLSearchParams();
  if (q) backQueryParams.set('q', q);
  if (kategori) backQueryParams.set('kategori', kategori);
  if (status) backQueryParams.set('status', status);
  if (safePage > 1) backQueryParams.set('page', String(safePage));
  const queryBack = backQueryParams.toString();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Kulakno',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        inLanguage: 'id',
        areaServed: 'Malang Raya',
        description:
          'Ingin modal usaha lebih murah? Beli bahan baku kafe, warkop, dan katering bareng di Malang Raya dengan harga grosir mulai 1 porsi.',
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Bisa beli cuma 1 porsi saja?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Bisa. Anda bisa pesan mulai dari 1 porsi sesuai kebutuhan usaha, selama sisa kuota masih ada.',
            },
          },
          {
            '@type': 'Question',
            name: 'Harus bikin akun atau login dulu?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Tidak perlu. Anda bisa langsung cek harga, hitung totalnya, dan pesan lewat WhatsApp.',
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-kertas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <HeaderPublik />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="bg-putih border-b border-garis">
          <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 md:py-14 space-y-8 md:space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                <p className="text-sm font-bold text-perunggu-800">
                  Beli Bareng Bahan Baku UMKM · Malang Raya
                </p>

                <h1 className="text-[28px] sm:text-[36px] lg:text-[44px] leading-[1.12] tracking-tight font-extrabold text-primer-900 text-balance max-w-2xl">
                  Ingin modal usaha lebih murah? Ayo beli bahan baku bareng-bareng!
                </h1>

                <p className="text-base md:text-[17px] text-teks-redup leading-relaxed max-w-xl">
                  Cocok untuk kafe, warkop, warung makan, dan katering di Malang Raya. Beli cup, biji kopi, susu, gula aren, sampai minyak goreng pakai harga grosir—ambil mulai 1 porsi saja tanpa harus stok sekarton.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#katalog-patungan"
                    className="min-h-[48px] px-6 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <span>Lihat Bahan Baku</span>
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </a>

                  <a
                    href="#cara-pesan"
                    className="min-h-[48px] px-4 rounded-[10px] border border-primer-700 bg-putih hover:bg-primer-100 text-primer-700 text-base font-bold inline-flex items-center justify-center whitespace-nowrap transition-colors"
                  >
                    Cara Beli
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative h-full min-h-[240px] rounded-[12px] border border-garis overflow-hidden bg-primer-100">
                  <Image
                    src="/images/hero-kulakno.jpg"
                    alt="Bahan baku kafe dan usaha kuliner UMKM Malang Raya harga grosir"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    priority
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-jejak grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-8">
              <div className="space-y-1">
                <p className="text-2xl font-extrabold text-perunggu-800 tabular-nums">
                  Hemat ~{avgDiscountPercent}%
                </p>
                <p className="text-sm font-bold text-teks">Lebih murah dari harga eceran</p>
                <p className="text-xs text-teks-redup">
                  Langsung ketahuan selisih hematnya sebelum Anda pesan.
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-extrabold text-primer-700 tabular-nums">
                  {loadError ? '—' : `${openPackagesCount} Paket Dibuka`}
                </p>
                <p className="text-sm font-bold text-teks">Stok patungan minggu ini</p>
                <p className="text-xs text-teks-redup">
                  Sisa kuota dan tanggal tutupnya bisa dicek langsung.
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-extrabold text-primer-700 tabular-nums">
                  Mulai 1 Porsi
                </p>
                <p className="text-sm font-bold text-teks">Modal tetap ringan</p>
                <p className="text-xs text-teks-redup">
                  Beli secukupnya untuk jualan, tidak perlu nyetok banyak.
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
                Daftar Bahan Baku Minggu Ini
              </p>
              <h2 className="text-[24px] md:text-[30px] leading-tight font-extrabold text-primer-900">
                Pilih Bahan Baku yang Sedang Dibuka
              </h2>
            </div>
            <p className="text-sm text-teks-redup">
              Klik produk untuk hitung jumlah porsi dan pesan lewat WhatsApp.
            </p>
          </div>

          {memakaiDataContoh && (
            <div className="rounded-[10px] bg-primer-100/70 border border-primer-700/20 px-4 py-2.5 text-xs text-primer-900">
              Mode pratinjau lokal (data contoh). Untuk menampilkan data Supabase Anda di lokal, salin <code className="font-bold">.env.example</code> menjadi <code className="font-bold">.env.local</code> lalu isi <code className="font-bold">SUPABASE_URL</code> dan <code className="font-bold">SUPABASE_PUBLISHABLE_KEY</code>, kemudian restart server.
            </div>
          )}

          <Suspense
            fallback={
              <div className="h-24 bg-putih border border-garis rounded-[12px] animate-pulse" />
            }
          >
            <PencarianFilter categories={categories} />
          </Suspense>

          {loadError ? (
            <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
              <h3 className="text-lg font-bold text-primer-900">Gagal memuat data</h3>
              <p className="text-sm text-teks-redup">
                Periksa koneksi Anda, lalu coba lagi.
              </p>
              <div>
                <Link
                  href="/#katalog-patungan"
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors"
                >
                  Muat ulang
                </Link>
              </div>
            </div>
          ) : items.length === 0 ? (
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
                  <Link
                    href="/#katalog-patungan"
                    className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-sm font-bold transition-colors"
                  >
                    Reset filter
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-sm text-teks-redup">
                <span className="tabular-nums">
                  Menampilkan {items.length} dari {total} paket patungan
                </span>
                {totalPages > 1 && (
                  <span className="tabular-nums">
                    Halaman {safePage} dari {totalPages}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((item) => (
                  <KartuProduk key={item.id} produk={item} queryBack={queryBack} />
                ))}
              </div>

              <Paginasi
                page={safePage}
                totalPages={totalPages}
                searchParamsObj={{ q, kategori, status }}
              />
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
                    Untungnya Beli Bareng
                  </p>
                  <h2 className="text-2xl font-extrabold leading-snug">
                    Modal belanja lebih irit, untung jualan lebih besar
                  </h2>
                  <p className="text-sm text-primer-100 leading-relaxed">
                    Tidak perlu keluar modal besar hanya untuk beli satu dus pabrik. Di Kulakno, kuota grosir dibagi bareng sesama pemilik usaha di Malang Raya.
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-primer-100 border-t border-primer-700 pt-4">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-perunggu-100" aria-hidden="true" />
                    <span>Tidak butuh gudang besar untuk simpan stok berlebih.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-perunggu-100" aria-hidden="true" />
                    <span>Bisa beli mulai 1 porsi saja sesuai kebutuhan harian.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-perunggu-100" aria-hidden="true" />
                    <span>Harga dan selisih hematnya jelas terlihat sebelum pesan.</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7 space-y-4 flex flex-col justify-center">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-perunggu-800">
                    Contoh Perhitungan Hemat
                  </p>
                  <h3 className="text-[22px] font-extrabold text-primer-900">
                    Perbandingan harga biasa vs beli bareng (5 porsi)
                  </h3>
                  <p className="text-sm text-teks-redup">
                    Dihitung langsung dari harga produk yang sedang dibuka sekarang.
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
                          const eceran = Number(item.harga_eceran_normal || item.harga_grosir);
                          const hemat5 = (eceran - Number(item.harga_grosir)) * 5;
                          return (
                            <tr key={item.id} className="hover:bg-kertas/50">
                              <td className="py-3 px-4">
                                <div className="font-bold text-teks">{item.nama_produk}</div>
                                <div className="text-xs text-teks-redup">{item.satuan_porsi}</div>
                              </td>
                              <td className="py-3 px-4 text-teks-redup line-through tabular-nums">
                                {formatRupiah(eceran)}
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
                                  href={`/produk/${item.id}`}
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
            <p className="text-xs font-bold text-perunggu-800">Tanya Jawab</p>
            <h2 className="text-[22px] md:text-[28px] leading-tight font-extrabold text-primer-900">
              Pertanyaan yang sering ditanyakan
            </h2>
          </div>

          <FaqInteraktif />
        </section>

        {/* 6. CLOSING CTA BAND */}
        <section className="max-w-[1120px] mx-auto px-4 md:px-6 pb-12">
          <div className="bg-primer-700 text-putih rounded-[12px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-xl md:text-2xl font-extrabold leading-snug">
                Yuk, beli bahan baku harga grosir sebelum kuotanya penuh!
              </h2>
              <p className="text-sm text-primer-100 leading-relaxed">
                Cek sisa porsi yang masih tersedia dan kirim pesanan lewat WhatsApp sekarang.
              </p>
            </div>
            <a
              href="#katalog-patungan"
              className="min-h-[48px] px-6 rounded-[10px] bg-putih text-primer-900 hover:bg-primer-100 text-sm font-extrabold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
            >
              Lihat Bahan Baku
            </a>
          </div>
        </section>
      </main>

      <FooterPublik />
    </div>
  );
}
