import Link from "next/link";
import GridProduk from "@/components/GridProduk";
import BannerBeranda from "@/components/BannerBeranda";
import TerakhirDilihat from "@/components/TerakhirDilihat";
import CSButton from "@/components/CSButton";
import { getProdukList, getKategoriList } from "@/lib/data";
import { getToko } from "@/lib/pengaturan";
import Ikon from "@/components/Ikon";

export const dynamic = "force-dynamic";

const LANGKAH = [
  ["1", "Daftar akun UMKM", "Daftar gratis agar pesanan terverifikasi dan bebas PO palsu."],
  ["2", "Pilih item & slot", "Lihat sisa slot tiap bahan baku/kemasan, lalu ambil sejumlah slot."],
  ["3", "Bayar DP", "Bayar DP kecil. Slot terkunci otomatis dan bill DP langsung terbit."],
  ["4", "Lunasi saat COD", "Sisa pembayaran dibayar saat serah-terima barang, di luar aplikasi."],
];
const KEUNGGULAN = [
  ["uang", "Harga grosir patungan", "Beli bareng, dapat harga supplier yang tidak bisa dicapai sendirian."],
  ["gembok", "Slot transparan & aman", "Sisa slot selalu akurat dan tidak bisa terjual melebihi kuota."],
  ["struk", "DP jelas, COD fleksibel", "Rincian DP dan sisa pelunasan tertulis rapi di bill yang bisa dicetak."],
  ["tim", "Supplier terkurasi", "Item hasil negosiasi koordinator Kulakno dengan supplier terpercaya."],
];
const FAQ = [
  ["Apa itu buying group?", "Sekelompok UMKM yang membeli dalam jumlah besar bersama-sama. Tiap UMKM mengambil sebagian kuota (slot), sehingga semua mendapat harga grosir."],
  ["Apakah bayar penuh di aplikasi?", "Tidak. Di aplikasi hanya DP (simulasi). Sisa pembayaran dilunasi saat COD di luar aplikasi."],
  ["Bagaimana kalau slot habis?", "Tombol pesan dinonaktifkan. Anda bisa chat CS untuk tanya gelombang berikutnya atau request barang lain."],
];

const tombolUtama = "inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700";
const tombolSekunder = "inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50";

export default async function Beranda() {
  const [{ items, total }, kategori, toko] = await Promise.all([getProdukList({ perPage: 4 }), getKategoriList(), getToko()]);
  return (
    <div className="space-y-16">
      {/* HERO */}
      <section className="grid gap-10 pt-2 lg:grid-cols-2 lg:items-stretch">
        <div className="flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-700">Buying group bahan baku &amp; kemasan UMKM</p>
            <h1 className="mt-3 text-balance text-[clamp(2.25rem,4vw,3.35rem)] font-bold leading-[1.1]">In this economy, group buying Solusinya.</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600">Beli bahan baku harga grosir tanpa modal besar dengan sistem beli patungan, sekaligus bantu supplier lokal terus berkembang. Cukup ambil slot sesuai kebutuhanmu, amankan pakai DP, dan lunasi pas barang sampai (COD).</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/katalog" className={tombolUtama}>Lihat Katalog <span aria-hidden="true">→</span></Link>
              <Link href="/umkm/daftar" className={tombolSekunder}>Daftar UMKM</Link>
            </div>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-gray-200 pt-6">
            <div><dt className="text-xs text-gray-500">Item aktif</dt><dd className="mt-1 font-display text-base font-semibold">{total}</dd></div>
            <div><dt className="text-xs text-gray-500">Kategori</dt><dd className="mt-1 font-display text-base font-semibold">{kategori.length}</dd></div>
            <div><dt className="text-xs text-gray-500">Pelunasan</dt><dd className="mt-1 font-display text-base font-semibold">COD</dd></div>
          </dl>
        </div>
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-produksi.jpg" alt="Ruang produksi UMKM dengan karung bahan baku dan timbangan" className="h-full min-h-[300px] w-full object-cover" />
        </div>
      </section>

      <BannerBeranda />

      {/* PRODUK UNGGULAN */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-700">Kulakan yang sedang dibuka</p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Ambil slot, dapat harga grosir</h2>
          </div>
          <Link href="/katalog" className="text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline">Lihat semua →</Link>
        </div>
        <GridProduk items={items} kosong="Belum ada produk kulakan yang dibuka." />
        {kategori.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {kategori.map((k) => <Link key={k.id} href={`/kategori/${k.slug}`} className="rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm transition-colors hover:border-emerald-800">{k.nama}</Link>)}
          </div>
        )}
      </section>

      {/* CARA KERJA */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-200 lg:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/bahan-baku.jpg" alt="Bahan baku lokal pilihan di atas meja" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </div>
        <div className="lg:col-span-7">
          <h2 className="text-2xl font-bold sm:text-3xl">Cara kerja Kulakno</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">Empat langkah sederhana dari daftar sampai barang diterima.</p>
          <ol className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
            {LANGKAH.map(([n, j, d]) => (
              <li key={n} className="py-5">
                <h3 className="text-base font-semibold">0{n}. {j}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* KEUNGGULAN */}
      <section>
        <p className="text-xs font-medium text-emerald-700">Kenapa memilih Kulakno?</p>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Belanja bareng, hemat bareng</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KEUNGGULAN.map(([ikon, j, d]) => (
            <div key={j} className="rounded-xl border border-gray-200 bg-white p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800"><Ikon nama={ikon} className="h-5 w-5" /></span>
              <h3 className="mt-4 text-base font-semibold">{j}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl">
        <h2 className="mb-5 text-2xl font-bold sm:text-3xl">Pertanyaan umum</h2>
        <div className="divide-y divide-gray-200 border-y border-gray-200">
          {FAQ.map(([q, a]) => (
            <details key={q} className="py-4"><summary className="cursor-pointer text-[15px] font-semibold">{q}</summary><p className="mt-2 text-sm leading-relaxed text-gray-600">{a}</p></details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-emerald-50 p-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-emerald-900">Siap kulakan lebih hemat?</h2>
          <p className="mt-1 text-sm text-emerald-800">Daftar sekarang, atau tanya dulu ke CS kami.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/umkm/daftar" className={tombolUtama}>Daftar UMKM</Link>
          <CSButton nomor={toko.wa} topik="bantuan" label="Tanya CS via WhatsApp" className="bg-white" />
        </div>
      </section>

      <TerakhirDilihat />
    </div>
  );
}
