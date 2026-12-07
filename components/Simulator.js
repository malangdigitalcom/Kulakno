"use client";
import { useState } from "react";
import Input from "./Input";
import { rupiah } from "@/lib/wa";

export default function Simulator() {
  const [eceran, setEceran] = useState(95000);
  const [grosir, setGrosir] = useState(82000);
  const [jumlah, setJumlah] = useState(10);

  const hematBulan = Math.max(0, (eceran - grosir) * jumlah);
  const persen = eceran > 0 ? Math.max(0, Math.round(((eceran - grosir) / eceran) * 100)) : 0;
  const angka = (set) => (e) => set(Number(e.target.value) || 0);

  return (
    <div className="grid gap-8 rounded-[20px] border-2 border-line-strong bg-cream p-6 md:grid-cols-2 md:p-8">
      <div className="space-y-4">
        <Input label="Harga eceran per satuan (Rp)" type="number" inputMode="numeric" min="0" value={eceran} onChange={angka(setEceran)} />
        <Input label="Harga patungan per satuan (Rp)" type="number" inputMode="numeric" min="0" value={grosir} onChange={angka(setGrosir)} />
        <Input label="Kebutuhan per bulan (satuan)" type="number" inputMode="numeric" min="0" value={jumlah} onChange={angka(setJumlah)} bantuan="Misalnya jumlah kg atau pak yang kamu beli tiap bulan." />
      </div>

      <div className="flex flex-col justify-center rounded-lg border border-line bg-white p-6">
        <p className="text-sm text-muted">Perkiraan hemat per bulan</p>
        <p className="mt-1 font-heading text-4xl font-bold text-tertiary">{rupiah(hematBulan)}</p>
        <p className="mt-2 text-sm text-muted">
          Hemat {persen}% dari harga eceran. Dalam setahun kira-kira {rupiah(hematBulan * 12)}.
        </p>
      </div>
    </div>
  );
}
