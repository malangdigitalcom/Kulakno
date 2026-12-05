"use client";
import { useApp } from "@/components/AppState";

export default function BandingkanButton({ id, className = "" }) {
  const { banding, toggleBanding } = useApp();
  const on = banding.includes(id);
  return (
    <button type="button" onClick={() => toggleBanding(id)} aria-pressed={on} className={`rounded border px-2 py-1 text-xs ${on ? "border-emerald-600 bg-emerald-50 text-emerald-700" : ""} ${className}`}>
      {on ? "✓ Dibandingkan" : "⚖ Bandingkan"}
    </button>
  );
}
