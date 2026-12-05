import FilterBar from "@/components/FilterBar";
import GridProduk from "@/components/GridProduk";
import Pagination from "@/components/Pagination";
import { getProdukList, getKategoriList } from "@/lib/data";

export const metadata = { title: "Katalog — Kulakno" };
export const dynamic = "force-dynamic";

export default async function Katalog({ searchParams }) {
  const sp = await searchParams;
  const s = (k) => (typeof sp[k] === "string" ? sp[k] : "");
  const q = s("q"), kategori = s("kategori"), urut = s("urut");
  const [hasil, daftarKategori] = await Promise.all([
    getProdukList({ q, kategori, urut, page: s("halaman") }),
    getKategoriList(),
  ]);
  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Katalog Kulakan Patungan</h1>
      <FilterBar kategori={daftarKategori} q={q} aktif={kategori} urut={urut} aksi="/katalog" />
      <GridProduk items={hasil.items} kosong={q || kategori ? "Tidak ada produk yang cocok dengan pencarian Anda." : "Belum ada produk kulakan yang dibuka."} />
      <Pagination page={hasil.page} totalHalaman={hasil.totalHalaman} basePath="/katalog" params={{ q, kategori, urut }} />
    </section>
  );
}