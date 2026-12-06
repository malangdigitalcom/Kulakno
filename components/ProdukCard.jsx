import Link from "next/link";
import Foto from "@/components/Foto";
import FavoritButton from "@/components/FavoritButton";
import BandingkanButton from "@/components/BandingkanButton";
import ProgressSlot from "@/components/ProgressSlot";
import { rupiah } from "@/lib/format";

export default function ProdukCard({ p }) {
  const habis = p.sisa_slot <= 0;
  const coret = p.harga_normal && p.harga_normal > p.harga; // US-20
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={`/produk/${p.id}`} className="block">
        <div className="relative">
          <Foto src={p.foto_url} alt={p.nama} className={`h-40 w-full ${habis ? "opacity-50" : ""}`} />
          {p.badge && <span className="absolute left-2 top-2 rounded bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">{p.badge}</span>}
          {habis && <span className="absolute bottom-2 left-2 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">Habis / Slot Penuh</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col space-y-1 p-3">
        {p.kategori?.slug ? <Link href={`/kategori/${p.kategori.slug}`} className="text-xs font-medium text-emerald-700 hover:underline">{p.kategori.nama}</Link> : <p className="text-xs font-medium text-emerald-700">Tanpa kategori</p>}
        <Link href={`/produk/${p.id}`}><h3 className="line-clamp-2 font-semibold text-gray-900">{p.nama}</h3></Link>
        <p className="font-bold text-emerald-700">
          {rupiah(p.harga)} <span className="text-xs font-normal text-gray-500">/ slot</span>
          {coret && <span className="ml-2 text-xs font-normal text-gray-400 line-through">{rupiah(p.harga_normal)}</span>}
        </p>
        {p.slot_total > 0 ? <ProgressSlot total={p.slot_total} sisa={p.sisa_slot} /> : !habis && <p className="text-xs text-gray-500">Sisa {p.sisa_slot} slot</p>}
        <div className="mt-auto pt-2"><BandingkanButton id={p.id} /></div>
      </div>
      <FavoritButton id={p.id} className="absolute right-2 top-2" />
    </div>
  );
}