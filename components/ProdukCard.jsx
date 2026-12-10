import Link from "next/link";
import Foto from "@/components/Foto";
import FavoritButton from "@/components/FavoritButton";
import BandingkanButton from "@/components/BandingkanButton";
import BatasPO from "@/components/BatasPO";
import { rupiah } from "@/lib/format";

export default function ProdukCard({ p }) {
  const habis = p.sisa_slot <= 0;
  const coret = p.harga_normal && p.harga_normal > p.harga; // US-20
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-colors hover:border-emerald-800">
      <Link href={`/produk/${p.id}`} className="block">
        <div className="relative">
          <Foto src={p.foto_url} alt={p.nama} className={`h-32 w-full sm:h-40 ${habis ? "opacity-50" : ""}`} />
          {p.badge && (
            <span className="absolute left-2 top-2 rounded bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white sm:text-xs">
              {p.badge}
            </span>
          )}
          {habis && (
            <span className="absolute bottom-2 left-2 rounded bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white sm:text-xs">
              Habis / Slot Penuh
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-2.5 sm:p-3.5">
        {p.kategori?.slug ? (
          <Link href={`/kategori/${p.kategori.slug}`} className="truncate text-[11px] font-medium text-emerald-700 hover:underline sm:text-xs">
            {p.kategori.nama}
          </Link>
        ) : (
          <p className="text-[11px] font-medium text-emerald-700 sm:text-xs">Tanpa kategori</p>
        )}
        <Link href={`/produk/${p.id}`}>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 sm:text-base">{p.nama}</h3>
        </Link>
        <div className="pt-0.5">
          <p className="font-mono text-sm font-semibold tabular-nums text-emerald-700 sm:text-base">
            {rupiah(p.harga)}{" "}
            <span className="text-[11px] font-normal text-gray-500 sm:text-xs">/ slot</span>
          </p>
          {coret && (
            <p className="font-mono text-[11px] text-gray-400 line-through tabular-nums sm:text-xs">
              {rupiah(p.harga_normal)}
            </p>
          )}
        </div>
        {p.slot_total > 0 && (
          <div className="pt-1">
            <div
              className="h-1.5 overflow-hidden rounded-full bg-gray-200"
              role="img"
              aria-label={`${p.slot_total - p.sisa_slot} dari ${p.slot_total} slot terisi`}
            >
              <div
                className="h-full rounded-full bg-emerald-600"
                style={{ width: `${Math.min(100, Math.round(((p.slot_total - p.sisa_slot) / p.slot_total) * 100))}%` }}
              />
            </div>
            <p className="mt-1 flex justify-between text-[11px] text-gray-500 sm:text-xs">
              <span className="font-mono tabular-nums">{p.slot_total - p.sisa_slot}/{p.slot_total} slot</span>
              {!habis && <span>Sisa {p.sisa_slot}</span>}
            </p>
          </div>
        )}
        {!(p.slot_total > 0) && !habis && <p className="text-[11px] text-gray-500 sm:text-xs">Sisa {p.sisa_slot} slot</p>}
        <BatasPO batas={p.batas_po} className="pt-0.5 text-[11px] sm:text-xs" />
        <div className="mt-auto pt-1.5">
          <BandingkanButton id={p.id} />
        </div>
      </div>
      <FavoritButton id={p.id} className="absolute right-2 top-2" />
    </div>
  );
}
