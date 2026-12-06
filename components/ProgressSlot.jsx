// Progress bar slot patungan: terisi = slot_total - sisa_slot, berjalan sampai 100% (slot penuh).
export default function ProgressSlot({ total, sisa, besar = false }) {
  const t = Math.max(0, Number(total) || 0);
  const s = Math.max(0, Number(sisa) || 0);
  const terisi = Math.min(t, Math.max(0, t - s));
  const persen = t > 0 ? Math.min(100, Math.floor((terisi / t) * 100)) : 0;
  const penuh = t > 0 && s <= 0;
  const warna = penuh ? "bg-red-500" : persen >= 75 ? "bg-amber-500" : "bg-emerald-500";
  if (t <= 0) return null;
  return (
    <div className={besar ? "space-y-1.5" : "space-y-1"}>
      <div className={`flex items-center justify-between ${besar ? "text-sm" : "text-xs"} text-gray-500`}>
        <span>{penuh ? "Slot penuh" : `Sisa ${s} slot`}</span>
        <span className="font-semibold">{terisi}/{t} slot · {persen}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={persen}
        aria-label={`Slot terisi ${persen} persen`}
        className={`w-full overflow-hidden rounded-full bg-gray-200 dark:bg-white/10 ${besar ? "h-3" : "h-2"}`}
      >
        <div className={`h-full rounded-full transition-all duration-500 ${warna}`} style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}
