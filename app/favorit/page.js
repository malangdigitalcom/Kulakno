import Link from "next/link";
import DaftarFavorit from "./DaftarFavorit";
import { getUmkm } from "@/lib/auth";
import Ikon from "@/components/Ikon";
import UmkmNav from "@/app/umkm/UmkmNav";

export const metadata = { title: "Favorit — Kulakno" };
export const dynamic = "force-dynamic";

export default async function HalamanFavorit() {
  const umkm = await getUmkm();
  return (
    <div className="space-y-4">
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
            <Link
              href="/katalog"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              <Ikon nama="paket" className="h-3.5 w-3.5" />
              <span>Lihat Katalog</span>
            </Link>
          </div>
          <UmkmNav />
        </div>
      )}

      <h1 className="text-2xl font-bold">Daftar Belanja Rutin (Favorit)</h1>
      <DaftarFavorit />
    </div>
  );
}
