"use client";
import { useEffect, useState } from "react";
import { sisaMs } from "@/lib/batas-po";

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function labelSisa(ms) {
  const hari = Math.floor(ms / 86400000);
  const jam = Math.floor((ms % 86400000) / 3600000);
  if (hari > 0) return `${hari} hari lagi`;
  if (jam > 0) return `${jam} jam lagi`;
  return "kurang dari 1 jam lagi";
}

// Tidak menampilkan apa-apa jika produk tidak punya batas PO.
export default function BatasPO({ batas, className = "" }) {
  // "sisa" dihitung setelah halaman tampil di browser, supaya server dan
  // browser merender HTML yang sama (tidak memicu error hydration).
  const [sisa, setSisa] = useState(null);

  useEffect(() => {
    if (!batas) return;
    const hitung = () => setSisa(sisaMs(batas));
    hitung();
    const t = setInterval(hitung, 60000);
    return () => clearInterval(t);
  }, [batas]);

  if (!batas) return null;

  const tutup = sisa !== null && sisa <= 0;
  const segera = sisa !== null && sisa > 0 && sisa < 2 * 86400000;
  const warna = tutup
    ? "text-red-700 dark:text-red-400"
    : segera
      ? "text-amber-700 dark:text-amber-400"
      : "text-gray-600 dark:text-gray-400";

  return (
    <p className={`flex items-center gap-1.5 text-xs font-medium ${warna} ${className}`}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      {tutup ? (
        <span>PO ditutup</span>
      ) : (
        <span>
          Batas PO: {fmtTanggal.format(new Date(batas))} WIB
          {sisa !== null && <> · {labelSisa(sisa)}</>}
        </span>
      )}
    </p>
  );
}