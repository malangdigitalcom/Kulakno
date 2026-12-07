"use client";
import { useState } from "react";
import { FilterChip } from "./Chip";
import ProductCard from "./ProductCard";

export default function KatalogGrid({ produk, kategori }) {
  const [aktif, setAktif] = useState("Semua");
  const tampil = aktif === "Semua" ? produk : produk.filter((p) => p.kategori === aktif);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
        {kategori.map((k) => (
          <FilterChip key={k} terpilih={aktif === k} onClick={() => setAktif(k)}>
            {k}
          </FilterChip>
        ))}
      </div>

      {tampil.length === 0 ? (
        <p className="mt-8 rounded-lg border border-line bg-white p-6 text-muted">
          Belum ada patungan di kategori ini. Pilih kategori lain atau cek lagi besok.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tampil.map((p) => (
            <ProductCard key={p.id} produk={p} />
          ))}
        </div>
      )}
    </div>
  );
}
