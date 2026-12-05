import { notFound } from "next/navigation";
import FilterBar from "@/components/FilterBar";
import GridProduk from "@/components/GridProduk";
import Pagination from "@/components/Pagination";
import { getKategoriBySlug, getProdukList } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const k = await getKategoriBySlug(slug);
  return { title: k ? `${k.nama} — Kulakno` : "Kategori tidak ditemukan — Kulakno" };
}

// US-49
export default async function HalamanKategori({ params, searchParams }) {
  const { slug } = await params;
  const k = await getKategoriBySlug(slug);
  if (!k) notFound();
  const sp = await searchParams;
  const s = (x) => (typeof sp[x] === "string" ? sp[x] : "");
  const hasil = await getProdukList({ kategori: k.slug, q: s("q"), urut: s("urut"), page: s("halaman") });
  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Kategori: {k.nama}</h1>
      <FilterBar kategori={[]} q={s("q")} urut={s("urut")} aksi={`/kategori/${k.slug}`} sembunyiKategori />
      <GridProduk items={hasil.items} kosong="Belum ada produk aktif di kategori ini." />
      <Pagination page={hasil.page} totalHalaman={hasil.totalHalaman} basePath={`/kategori/${k.slug}`} params={{ q: s("q"), urut: s("urut") }} />
    </section>
  );
}
