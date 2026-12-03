import { sisaKuota } from '../shared/hitung.ts';

interface BarKuotaProps {
  kuotaTarget: number;
  kuotaTerisi: number;
  tampilSisa?: boolean;
}

export function BarKuota({ kuotaTarget, kuotaTerisi, tampilSisa = true }: BarKuotaProps) {
  const safeTarget = Math.max(1, kuotaTarget);
  const safeTerisi = Math.max(0, Math.min(kuotaTerisi, safeTarget));
  const persen = Math.round((safeTerisi / safeTarget) * 100);
  const sisa = sisaKuota({ kuota_target: safeTarget, kuota_terisi: safeTerisi });
  const hampirPenuh = persen >= 80 && sisa > 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-bold text-teks tabular-nums">
          {safeTerisi} / {safeTarget} porsi
        </span>
        {hampirPenuh ? (
          <span className="text-xs font-bold text-perunggu-800 whitespace-nowrap">
            Hampir penuh
          </span>
        ) : tampilSisa ? (
          <span className="text-xs text-teks-redup tabular-nums whitespace-nowrap">
            {sisa > 0 ? `Sisa ${sisa} porsi` : 'Kuota terpenuhi'}
          </span>
        ) : null}
      </div>

      <div
        role="progressbar"
        aria-valuenow={safeTerisi}
        aria-valuemin={0}
        aria-valuemax={safeTarget}
        aria-label={`Kuota terisi ${safeTerisi} dari ${safeTarget} porsi`}
        className="w-full h-2.5 bg-jejak rounded-full overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${
            hampirPenuh ? 'bg-perunggu-600' : 'bg-primer-700'
          }`}
          style={{ width: `${persen}%` }}
        />
      </div>
    </div>
  );
}
