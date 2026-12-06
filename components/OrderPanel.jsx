"use client";
import { useState } from "react";
import { useApp } from "@/components/AppState";
import CSButton from "@/components/CSButton";
import { rupiah, pesanProduk, waUrl } from "@/lib/format";
import Link from "next/link";
import { catatKlik } from "@/lib/klik-client";
import Ikon from "@/components/Ikon";

// US-12 jumlah, US-19 habis, US-21 keranjang, US-48 varian, US-52 pesan slot PO (wajib akun UMKM)
export default function OrderPanel({ produk, varian = [], waNomor }) {
  const { tambah } = useApp();
  const maks = Math.max(0, produk.sisa_slot);
  const [jumlah, setJumlah] = useState(1);
  const [vid, setVid] = useState(varian[0]?.id ?? "");
  const [info, setInfo] = useState("");
  const pilih = varian.find((v) => v.id === vid) ?? null;
  const harga = pilih ? pilih.harga : produk.harga;

  if (maks <= 0) {
    return (
      <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
        <p className="font-semibold text-red-700">Habis / Slot Penuh</p>
        <p className="text-sm text-gray-600">Tanyakan status gelombang berikutnya atau request barang lain ke CS.</p>
        <div className="flex flex-wrap gap-2">
          <CSButton nomor={waNomor} topik="status" item={produk.nama} produkId={produk.id} label="Tanya status" />
          <CSButton nomor={waNomor} topik="request" produkId={produk.id} label="Request barang lain" />
        </div>
      </div>
    );
  }

  const atur = (n) => setJumlah(Math.min(Math.max(1, Number.isFinite(n) ? n : 1), maks));
  const href = waUrl(waNomor, pesanProduk({ produk, jumlah, varian: pilih }));
  return (
    <div className="space-y-3 rounded-xl border bg-white p-4">
      {varian.length > 0 && (
        <label className="block text-sm font-medium">Pilih paket / varian
          <select value={vid} onChange={(e) => setVid(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2">
            {varian.map((v) => <option key={v.id} value={v.id}>{v.nama} — {rupiah(v.harga)}</option>)}
          </select>
        </label>
      )}
      <p className="text-sm text-gray-600">Sisa slot: <b>{maks}</b> · Harga: <b>{rupiah(harga)}</b></p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => atur(jumlah - 1)} className="h-9 w-9 rounded border">−</button>
        <input type="number" min={1} max={maks} value={jumlah} onChange={(e) => atur(parseInt(e.target.value, 10))} className="w-20 rounded border px-2 py-1 text-center" aria-label="Jumlah slot" />
        <button type="button" onClick={() => atur(jumlah + 1)} className="h-9 w-9 rounded border">+</button>
      </div>
      <p className="font-semibold">Estimasi total: {rupiah(harga * jumlah)}</p>
      <div className="flex flex-wrap gap-2">
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => catatKlik(produk.id, "produk")} className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700">Pesan via WhatsApp</a>
        <Link href={`/umkm/pesan?produk=${produk.id}&jumlah=${jumlah}${pilih ? `&varian=${pilih.id}` : ""}`} className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">Pesan slot PO (bayar DP)</Link>
        <button type="button" onClick={() => { tambah({ id: produk.id, key: pilih ? `${produk.id}:${pilih.id}` : produk.id, nama: produk.nama, varian: pilih?.nama, harga, jumlah, maks }); setInfo("Ditambahkan ke keranjang"); setTimeout(() => setInfo(""), 2000); }}
          className="rounded-lg border border-emerald-600 px-5 py-3 font-semibold text-emerald-700"><Ikon nama="keranjang" className="mr-2 h-4 w-4" />Tambah ke keranjang</button>
      </div>
      {info && <p role="status" className="text-sm text-emerald-700">{info}</p>}
    </div>
  );
}
