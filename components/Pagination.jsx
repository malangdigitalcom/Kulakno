import Link from "next/link";
import Ikon from "@/components/Ikon";

// US-16: navigasi halaman; parameter lain (q, kategori, urut, po, label, ids) dipertahankan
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
    <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-2 text-sm sm:justify-center sm:gap-4">
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-800 transition-colors hover:bg-gray-50"
        >
          <Ikon nama="kiri" className="h-4 w-4" />
          <span>Sebelumnya</span>
        </Link>
      ) : (
        <span className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-400">
          <Ikon nama="kiri" className="h-4 w-4" />
          <span>Sebelumnya</span>
        </span>
      )}
      <span className="font-mono text-xs tabular-nums text-gray-600">
        Hal {page} / {totalHalaman}
      </span>
      {page < totalHalaman ? (
        <Link
          href={href(page + 1)}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-800 transition-colors hover:bg-gray-50"
        >
          <span>Berikutnya</span>
          <Ikon nama="kanan" className="h-4 w-4" />
        </Link>
      ) : (
        <span className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-400">
          <span>Berikutnya</span>
          <Ikon nama="kanan" className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
