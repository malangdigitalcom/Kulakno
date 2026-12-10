import Link from "next/link";
import { requireUmkm } from "@/lib/auth";
import { getProdukHarga } from "@/lib/data";
import Ikon from "@/components/Ikon";
import UmkmNav from "../UmkmNav";
import KalkulatorHpp from "./KalkulatorHpp";

export const metadata = { title: "Simulasi Hitung HPP — Kulakno" };
export const dynamic = "force-dynamic";

export default async function HalamanHppUmkm() {
  await requireUmkm("/umkm/hpp");
  const produk = await getProdukHarga();

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/umkm"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-50"
          >
            <Ikon nama="kiri" className="h-3.5 w-3.5" />
            <span>Kembali ke Dashboard UMKM</span>
          </Link>
        </div>
        <UmkmNav />
      </div>

      <div>
        <p className="text-xs font-medium text-emerald-700">Kalkulator privat UMKM</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Simulasi Hitung HPP Resep</h1>
        <p className="mt-1 text-sm text-gray-600">
          Hitung biaya bahan per porsi, margin jual, dan lihat rekomendasi bahan patungan di katalog Kulakno.
        </p>
      </div>

      <KalkulatorHpp produkList={produk} />
    </div>
  );
}
