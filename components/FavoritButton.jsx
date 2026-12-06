"use client";
import { useApp } from "@/components/AppState";
import Ikon from "@/components/Ikon";

export default function FavoritButton({ id, className = "" }) {
  const { fav, toggleFav } = useApp();
  const on = fav.includes(id);
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); toggleFav(id); }} aria-pressed={on}
      aria-label={on ? "Hapus dari favorit" : "Tambah ke favorit"} className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white/90 text-stone-600 backdrop-blur transition-colors hover:text-rose-600 ${className}`}>
      <Ikon nama="hati" isi={on} className={`h-4 w-4 ${on ? "text-rose-600" : ""}`} />
    </button>
  );
}
