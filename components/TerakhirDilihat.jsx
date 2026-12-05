"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import ProdukCard from "@/components/ProdukCard";
import { produkByIds } from "@/app/favorit/actions";

// US-36: tidak tampil bila kosong
export default function TerakhirDilihat() {
  const { siap, terakhir } = useApp();
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!siap || terakhir.length === 0) { setItems([]); return; }
    let batal = false;
    produkByIds(terakhir).then((r) => { if (!batal) setItems(terakhir.map((id) => r.find((p) => p.id === id)).filter(Boolean).slice(0, 4)); }).catch(() => {});
    return () => { batal = true; };
  }, [siap, terakhir]);
  if (items.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-lg font-bold">Terakhir dilihat</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((p) => <ProdukCard key={p.id} p={p} />)}</div>
    </section>
  );
}
