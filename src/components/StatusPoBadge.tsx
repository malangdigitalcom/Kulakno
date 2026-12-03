import type { StatusPo } from '../shared/types.ts';

interface StatusPoBadgeProps {
  status: StatusPo;
}

export function StatusPoBadge({ status }: StatusPoBadgeProps) {
  if (status === 'dibuka') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-sukses-100 text-sukses-700 whitespace-nowrap shrink-0">
        Dibuka
      </span>
    );
  }
  if (status === 'penuh') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-waspada-100 text-waspada-700 whitespace-nowrap shrink-0">
        Kuota penuh
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-jejak text-teks-redup whitespace-nowrap shrink-0">
      PO ditutup
    </span>
  );
}
