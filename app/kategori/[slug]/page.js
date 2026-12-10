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
  const q = s("q");
  const urut = s("urut");
  const po = s("po");
  const label = s("label");
  const idsStr = s("ids");
  const ids = label === "favorit" ? (idsStr ? idsStr.split(",") : []) : null;

  const hasil = await getProdukList({
    kategori: k.slug,
    q,
    urut,
    po,
    label,
    ids,
    page: s("halaman"),
  });

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Kategori: {k.nama}</h1>
      <FilterBar
        kategori={[]}
        q={q}
        urut={urut}
        po={po}
        label={label}
        total={hasil.total}
        tampilCount={hasil.items.length}
        aksi={`/kategori/${k.slug}`}
        sembunyiKategori
      />
      <GridProduk items={hasil.items} kosong="Belum ada produk aktif yang cocok di kategori ini." />
      <Pagination
        page={hasil.page}
        totalHalaman={hasil.totalHalaman}
        basePath={`/kategori/${k.slug}`}
        params={{ q, urut, po, label, ...(label === "favorit" ? { ids: idsStr } : {}) }}
      />
    </section>
  );
}
