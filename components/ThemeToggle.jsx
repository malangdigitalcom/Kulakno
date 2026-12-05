"use client";
import { useEffect, useState } from "react";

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
  return <button onClick={ganti} aria-label="Ganti tema" className="rounded border px-2 py-1 text-sm">{gelap ? "☀️ Terang" : "🌙 Gelap"}</button>;
}
