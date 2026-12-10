import Link from "next/link";
import FilterBar from "@/components/FilterBar";
import GridProduk from "@/components/GridProduk";
import Pagination from "@/components/Pagination";
import Ikon from "@/components/Ikon";
import UmkmNav from "@/app/umkm/UmkmNav";
import { getProdukList, getKategoriList } from "@/lib/data";
import { getUmkm } from "@/lib/auth";

export const metadata = { title: "Katalog — Kulakno" };
export const dynamic = "force-dynamic";

export default async function Katalog({ searchParams }) {
  const sp = await searchParams;
  const s = (k) => (typeof sp[k] === "string" ? sp[k] : "");
  const q = s("q");
  const kategori = s("kategori");
  const urut = s("urut");
  const po = s("po");
  const label = s("label");
  const idsStr = s("ids");
  const ids = label === "favorit" ? (idsStr ? idsStr.split(",") : []) : null;

  const [hasil, daftarKategori, umkm] = await Promise.all([
    getProdukList({ q, kategori, urut, po, label, ids, page: s("halaman") }),
    getKategoriList(),
    getUmkm(),
  ]);

  const adaFilter = Boolean(q || kategori || urut || po || label);
  const pesanKosong =
    label === "favorit" && (!ids || ids.length === 0)
      ? "Belum ada produk favorit. Tekan ikon hati pada produk untuk menyimpannya."
      : adaFilter
        ? "Tidak ada produk yang cocok dengan filter Anda."
        : "Belum ada produk kulakan yang dibuka.";

  return (
    <section className="space-y-4">
      {umkm && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/umkm"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-50"
            >
              <Ikon nama="kiri" className="h-3.5 w-3.5" />
              <span>Kembali ke Dashboard UMKM</span>
            </Link>
            <span className="text-xs text-gray-500">
              Masuk sebagai <strong className="text-gray-800">{umkm.akun.nama_umkm}</strong>
            </span>
          </div>
          <UmkmNav />
        </div>
      )}

      <div>
        <p className="text-xs font-medium text-emerald-700">Buying group bahan baku &amp; kemasan</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Katalog Kulakan Patungan</h1>
      </div>

      <FilterBar
        kategori={daftarKategori}
        q={q}
        aktif={kategori}
        urut={urut}
        po={po}
        label={label}
        total={hasil.total}
        tampilCount={hasil.items.length}
        aksi="/katalog"
      />
      <GridProduk items={hasil.items} kosong={pesanKosong} />
      <Pagination
        page={hasil.page}
        totalHalaman={hasil.totalHalaman}
        basePath="/katalog"
        params={{ q, kategori, urut, po, label, ...(label === "favorit" ? { ids: idsStr } : {}) }}
      />
    </section>
  );
}
