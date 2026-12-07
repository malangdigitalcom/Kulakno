import Button from "@/components/Button";
import KatalogGrid from "@/components/KatalogGrid";
import Simulator from "@/components/Simulator";
import { KATEGORI, PRODUK } from "@/lib/contoh-data";

export default function Beranda() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 md:pt-12">
        <div className="rounded-[20px] border border-line bg-sand px-6 py-12 md:px-12 md:py-20">
          <h1 className="max-w-2xl font-heading text-4xl font-bold leading-[1.15] tracking-[0.01em] md:text-5xl">
            Belanja bahan baku bareng, harga tetap grosir
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Kafe, warkop, resto, dan katering di Malang Raya patungan satu pesanan. Kamu cukup ambil
            porsi sesuai kebutuhan.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="#katalog" ukuran="besar">Lihat katalog</Button>
            <Button href="#simulasi" varian="garis" ukuran="besar">Hitung hemat</Button>
          </div>
        </div>
      </section>

      {/* Katalog */}
      <section id="katalog" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 md:py-20 lg:py-28">
        <h2 className="font-heading text-[26px] font-semibold leading-tight md:text-4xl">
          Patungan yang sedang buka
        </h2>
        <p className="mt-2 mb-8 max-w-xl text-muted">
          Pesanan diproses begitu kuota penuh. Kamu akan dikabari lewat WhatsApp.
        </p>
        <KatalogGrid produk={PRODUK} kategori={KATEGORI} />
      </section>

      {/* Simulasi */}
      <section id="simulasi" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14 md:pb-20 lg:pb-28">
        <h2 className="font-heading text-[26px] font-semibold leading-tight md:text-4xl">
          Hitung hemat kamu
        </h2>
        <p className="mt-2 mb-8 max-w-xl text-muted">
          Masukkan harga yang biasa kamu bayar, lihat selisihnya per bulan.
        </p>
        <Simulator />
      </section>
    </>
  );
}
