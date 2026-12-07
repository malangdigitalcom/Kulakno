export default function QuotaBar({ terisi, kuota }) {
  const persen = Math.min(100, Math.round((terisi / kuota) * 100));
  const sisa = Math.max(0, kuota - terisi);
  return (
    <div>
      <div
        role="progressbar"
        aria-valuenow={terisi}
        aria-valuemin={0}
        aria-valuemax={kuota}
        aria-label="Kuota patungan"
        className="h-2 overflow-hidden rounded-sm border border-line bg-sand"
      >
        <div className="h-full bg-tertiary" style={{ width: `${persen}%` }} />
      </div>
      <p className="mt-1.5 text-xs font-medium text-muted">
        {terisi} dari {kuota} porsi terisi. Sisa {sisa}.
      </p>
    </div>
  );
}
