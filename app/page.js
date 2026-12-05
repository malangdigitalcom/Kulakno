import Link from "next/link";
import GridProduk from "@/components/GridProduk";
import BannerBeranda from "@/components/BannerBeranda";
import TerakhirDilihat from "@/components/TerakhirDilihat";
import CSButton from "@/components/CSButton";
import { getProdukList, getKategoriList } from "@/lib/data";
import { getToko } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

const LANGKAH = [
  ["1", "Daftar akun UMKM", "Daftar gratis agar pesanan terverifikasi dan bebas PO palsu."],
  ["2", "Pilih item & slot", "Lihat sisa slot tiap bahan baku/kemasan, lalu ambil sejumlah slot."],
  ["3", "Bayar DP", "Bayar DP kecil. Slot terkunci otomatis dan bill DP langsung terbit."],
  ["4", "Lunasi saat COD", "Sisa pembayaran dibayar saat serah-terima barang, di luar aplikasi."],
];
const KEUNGGULAN = [
  ["💰", "Harga grosir patungan", "Beli bareng, dapat harga supplier yang tidak bisa dicapai sendirian."],
  ["🔒", "Slot transparan & aman", "Sisa slot selalu akurat dan tidak bisa terjual melebihi kuota."],
  ["🧾", "DP jelas, COD fleksibel", "Rincian DP dan sisa pelunasan tertulis rapi di bill yang bisa dicetak."],
  ["🤝", "Supplier terkurasi", "Item hasil negosiasi koordinator Kulakno dengan supplier terpercaya."],
];
const FAQ = [
  ["Apa itu buying group?", "Sekelompok UMKM yang membeli dalam jumlah besar bersama-sama. Tiap UMKM mengambil sebagian kuota (slot), sehingga semua mendapat harga grosir."],
  ["Apakah bayar penuh di aplikasi?", "Tidak. Di aplikasi hanya DP (simulasi). Sisa pembayaran dilunasi saat COD di luar aplikasi."],
  ["Bagaimana kalau slot habis?", "Tombol pesan dinonaktifkan. Anda bisa chat CS untuk tanya gelombang berikutnya atau request barang lain."],
];

export default async function Beranda() {
  const [{ items, total }, kategori, toko] = await Promise.all([getProdukList({ perPage: 4 }), getKategoriList(), getToko()]);
  return (
    <div className="space-y-14">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-900 px-6 py-14 text-white md:px-12 md:py-20">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-amber-400/20" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <p className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-medium">🌾 Buying group bahan baku & kemasan UMKM</p>
          <h1 className="text-3xl font-extrabold leading-tight md:text-5xl">Kulakan patungan, harga grosir untuk usaha kecilmu.</h1>
          <p className="mt-4 text-lg text-emerald-50">Gabung dengan UMKM lain, ambil slot, bayar DP, dan lunasi sisanya saat barang diterima (COD).</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/katalog" className="rounded-xl bg-amber-400 px-6 py-3 font-bold text-emerald-950 shadow hover:bg-amber-300">Lihat Katalog</Link>
            <Link href="/umkm/daftar" className="rounded-xl border border-white/60 px-6 py-3 font-semibold hover:bg-white/10">Daftar UMKM</Link>
          </div>
          <dl className="mt-9 flex flex-wrap gap-8 text-emerald-50">
            <div><dt className="text-sm">Item aktif</dt><dd className="text-2xl font-bold text-white">{total}</dd></div>
            <div><dt className="text-sm">Kategori</dt><dd className="text-2xl font-bold text-white">{kategori.length}</dd></div>
            <div><dt className="text-sm">Pelunasan</dt><dd className="text-2xl font-bold text-white">COD</dd></div>
          </dl>
        </div>
      </section>

      <BannerBeranda />

      {/* PRODUK UNGGULAN */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Kulakan yang sedang dibuka</h2>
          <Link href="/katalog" className="text-sm font-semibold text-emerald-700 hover:underline">Lihat semua →</Link>
        </div>
        <GridProduk items={items} kosong="Belum ada produk kulakan yang dibuka." />
        {kategori.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {kategori.map((k) => <Link key={k.id} href={`/kategori/${k.slug}`} className="rounded-full border bg-white px-4 py-1.5 text-sm hover:border-emerald-600">{k.nama}</Link>)}
          </div>
        )}
      </section>

      {/* CARA KERJA */}
      <section>
        <h2 className="mb-1 text-center text-2xl font-bold">Cara kerja Kulakno</h2>
        <p className="mb-6 text-center text-gray-500">Empat langkah sederhana dari daftar sampai barang diterima.</p>
        <ol className="grid gap-4 md:grid-cols-4">
          {LANGKAH.map(([n, j, d]) => (
            <li key={n} className="rounded-2xl border bg-white p-5">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">{n}</span>
              <h3 className="font-bold">{j}</h3><p className="mt-1 text-sm text-gray-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* KEUNGGULAN */}
      <section>
        <h2 className="mb-6 text-center text-2xl font-bold">Kenapa memilih Kulakno?</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KEUNGGULAN.map(([i, j, d]) => (
            <div key={j} className="rounded-2xl border bg-white p-5"><p className="text-3xl">{i}</p><h3 className="mt-2 font-bold">{j}</h3><p className="mt-1 text-sm text-gray-600">{d}</p></div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-2xl">
        <h2 className="mb-4 text-center text-2xl font-bold">Pertanyaan umum</h2>
        <div className="space-y-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="rounded-xl border bg-white p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm text-gray-600">{a}</p></details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-3xl bg-emerald-50 p-8 text-center">
        <h2 className="text-2xl font-bold text-emerald-900">Siap kulakan lebih hemat?</h2>
        <p className="mt-1 text-emerald-800">Daftar sekarang, atau tanya dulu ke CS kami.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/umkm/daftar" className="rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white hover:bg-emerald-700">Daftar UMKM</Link>
          <CSButton nomor={toko.wa} topik="bantuan" label="Tanya CS via WhatsApp" className="bg-white" />
        </div>
      </section>

      <TerakhirDilihat />
    </div>
  );
}