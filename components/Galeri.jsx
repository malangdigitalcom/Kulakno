"use client";
import { useState } from "react";
import Foto from "@/components/Foto";

// K-01: alamat foto bisa berupa /foto/... (dilayani lewat rewrites) atau https://... dari luar
const FOTO_VALID = /^(https?:\/\/|\/foto\/)/i;

// US-18: foto utama + thumbnail; tetap normal untuk 1 foto / 0 foto
export default function Galeri({ fotos, alt }) {
  const daftar = [...new Set((fotos || []).filter((u) => typeof u === "string" && FOTO_VALID.test(u)))];
  const [aktif, setAktif] = useState(0);
  if (daftar.length === 0) return <Foto src={null} alt={alt} className="h-72 w-full rounded-xl md:h-96" />;
  return (
    <div className="space-y-2">
      <Foto src={daftar[aktif]} alt={alt} className="h-72 w-full rounded-xl md:h-96" />
      {daftar.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {daftar.map((u, i) => (
            <button key={u} type="button" onClick={() => setAktif(i)} aria-label={`Foto ${i + 1}`}
              className={`shrink-0 overflow-hidden rounded-lg border-2 ${i === aktif ? "border-emerald-600" : "border-transparent"}`}>
              <Foto src={u} alt={`${alt} ${i + 1}`} className="h-16 w-16" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}