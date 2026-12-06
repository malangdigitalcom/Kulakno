"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import ProdukCard from "@/components/ProdukCard";
import { produkByIds } from "./actions";

// US-24: hanya item favorit; item yang sudah dihapus dari katalog otomatis tidak tampil
export default function DaftarFavorit() {
  const { fav, siap } = useApp();
  const [items, setItems] = useState(null);
  useEffect(() => {
    if (!siap) return;
    let batal = false;
    produkByIds(fav).then((r) => { if (!batal) setItems(r); }).catch(() => { if (!batal) setItems([]); });
    return () => { batal = true; };
  }, [fav, siap]);
  if (!siap || items === null) return <p className="text-gray-500">Memuat...</p>;
  const tampil = items.filter((p) => fav.includes(p.id));
  if (tampil.length === 0) return <p className="rounded-lg border border-dashed p-8 text-center text-gray-500">Belum ada favorit. Tekan ikon hati pada produk.</p>;
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{tampil.map((p) => <ProdukCard key={p.id} p={p} />)}</div>;
}
