"use client";
import { useApp } from "@/components/AppState";
import Ikon from "@/components/Ikon";

export default function BandingkanButton({ id, className = "" }) {
  const { banding, toggleBanding } = useApp();
  const on = banding.includes(id);
  return (
    <button type="button" onClick={() => toggleBanding(id)} aria-pressed={on} className={`inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium transition-colors hover:bg-gray-50 ${on ? "border-emerald-600 bg-emerald-50 text-emerald-700" : ""} ${className}`}>
      {on ? <><Ikon nama="centang" className="h-3.5 w-3.5" />Dibandingkan</> : <><Ikon nama="bandingkan" className="h-3.5 w-3.5" />Bandingkan</>}
    </button>
  );
}
