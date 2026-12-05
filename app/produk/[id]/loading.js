export default function LoadingDetail() {
  return (
    <div className="grid gap-6 md:grid-cols-2" aria-busy="true">
      <div className="skeleton h-72 md:h-96" />
      <div className="space-y-3"><div className="skeleton h-5 w-24" /><div className="skeleton h-8 w-3/4" /><div className="skeleton h-8 w-40" /><div className="skeleton h-24" /></div>
    </div>
  );
}
