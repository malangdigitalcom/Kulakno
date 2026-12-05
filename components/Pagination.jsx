import Link from "next/link";

// US-16: navigasi halaman; parameter lain (q, kategori, urut) dipertahankan
export default function Pagination({ page, totalHalaman, basePath = "/katalog", params = {} }) {
  if (totalHalaman <= 1) return null;
  const href = (n) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v && sp.set(k, v));
    if (n > 1) sp.set("halaman", n);
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <nav aria-label="Halaman" className="mt-6 flex items-center justify-center gap-3 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className="rounded border px-3 py-1">← Sebelumnya</Link> : <span className="rounded border px-3 py-1 opacity-40">← Sebelumnya</span>}
      <span>Halaman {page} dari {totalHalaman}</span>
      {page < totalHalaman ? <Link href={href(page + 1)} className="rounded border px-3 py-1">Berikutnya →</Link> : <span className="rounded border px-3 py-1 opacity-40">Berikutnya →</span>}
    </nav>
  );
}
