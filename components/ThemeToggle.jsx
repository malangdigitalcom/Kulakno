"use client";
import { useEffect, useState } from "react";
import Ikon from "@/components/Ikon";

// US-25: pilihan tema tersimpan di localStorage (skrip awal di layout mencegah kedip)
export default function ThemeToggle() {
  const [gelap, setGelap] = useState(false);
  useEffect(() => setGelap(document.documentElement.classList.contains("dark")), []);
  function ganti() {
    const baru = !gelap;
    setGelap(baru);
    document.documentElement.classList.toggle("dark", baru);
    try { localStorage.setItem("kulakno:tema", baru ? "gelap" : "terang"); } catch {}
  }
  return <button onClick={ganti} aria-label="Ganti tema" className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm transition-colors hover:bg-gray-50">{gelap ? <><Ikon nama="matahari" />Terang</> : <><Ikon nama="bulan" />Gelap</>}</button>;
}
