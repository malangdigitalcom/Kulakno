"use client";
import { useState } from "react";
import Ikon from "@/components/Ikon";

// US-23: Web Share API, cadangan salin ke clipboard, lalu cadangan prompt manual
export default function ShareButton({ judul }) {
  const [pesan, setPesan] = useState("");
  async function bagikan() {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: judul, url }); return; }
      await navigator.clipboard.writeText(url);
      setPesan("Link tersalin");
    } catch (e) {
      if (e?.name === "AbortError") return;
      window.prompt("Salin link ini:", url);
    }
    setTimeout(() => setPesan(""), 2500);
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={bagikan} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-50"><Ikon nama="tautan" />Bagikan</button>
      {pesan && <span role="status" className="text-sm text-emerald-700">{pesan}</span>}
    </span>
  );
}
