"use client";
import { useApp } from "@/components/AppState";

export default function FavoritButton({ id, className = "" }) {
  const { fav, toggleFav } = useApp();
  const on = fav.includes(id);
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); toggleFav(id); }} aria-pressed={on}
      aria-label={on ? "Hapus dari favorit" : "Tambah ke favorit"} className={`rounded-full bg-white/90 px-2 py-1 text-lg shadow ${className}`}>
      {on ? "❤️" : "🤍"}
    </button>
  );
}
