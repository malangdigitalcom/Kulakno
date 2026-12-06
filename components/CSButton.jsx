"use client";
import { KEBUTUHAN, templateCS, waUrl } from "@/lib/format";
import { catatKlik } from "@/lib/klik-client";
import Ikon from "@/components/Ikon";

// US-19 / US-55: tombol chat CS dengan template Nama, UMKM, Kebutuhan. US-40: klik dicatat non-blocking
export default function CSButton({ nomor, topik = "status", item = "", produkId = null, label = "Chat CS via WhatsApp", className = "" }) {
  let kebutuhan = KEBUTUHAN[topik] ?? KEBUTUHAN.bantuan;
  if (item) kebutuhan = kebutuhan.replace("[Nama Item / Kode Pesanan]", item).replace("[Nama Barang / Kemasan / Perkiraan Jumlah]", item);
  return (
    <a href={waUrl(nomor, templateCS(kebutuhan))} target="_blank" rel="noopener noreferrer" onClick={() => catatKlik(produkId, topik)}
       className={`inline-block rounded-lg border border-green-600 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50 ${className}`}>
      <Ikon nama="chat" className="mr-1.5 h-4 w-4" />{label}
    </a>
  );
}
