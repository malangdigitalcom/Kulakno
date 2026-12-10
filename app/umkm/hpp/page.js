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
    <div className="space-y-4">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/umkm"
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            <Ikon nama="kiri" className="h-3.5 w-3.5" />
            <span>Dashboard UMKM</span>
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
            <Ikon nama="gembok" className="h-3 w-3 shrink-0" />
            <span>Privat di browser</span>
          </span>
        </div>
        <UmkmNav />
      </div>

      <div>
        <h1 className="font-display text-xl font-bold text-gray-900 sm:text-2xl">
          Simulasi Hitung HPP Resep
        </h1>
        <p className="mt-0.5 text-xs text-gray-600 sm:text-sm">
          Hitung biaya per porsi dan margin jual, lalu bandingkan dengan harga patungan di Kulakno.
        </p>
      </div>

      <KalkulatorHpp produkList={produk} />
    </div>
  );
}
