import Link from 'next/link';

export function Paginasi({ page, totalPages, searchParamsObj = {} }) {
  if (totalPages <= 1) return null;

  const buildPageHref = (targetPage) => {
    const qs = new URLSearchParams();
    if (searchParamsObj.q) qs.set('q', searchParamsObj.q);
    if (searchParamsObj.kategori) qs.set('kategori', searchParamsObj.kategori);
    if (searchParamsObj.status) qs.set('status', searchParamsObj.status);
    if (targetPage > 1) qs.set('page', String(targetPage));
    const str = qs.toString();
    return str ? `/?${str}#katalog-patungan` : '/#katalog-patungan';
  };

  return (
    <nav
      aria-label="Paginasi katalog"
      className="flex items-center justify-center gap-2 pt-2 flex-wrap"
    >
      {page > 1 ? (
        <Link
          href={buildPageHref(page - 1)}
          className="min-h-[44px] px-4 rounded-[10px] border border-garis bg-putih text-sm font-bold text-teks hover:bg-primer-100 inline-flex items-center justify-center"
        >
          Sebelumnya
        </Link>
      ) : (
        <span className="min-h-[44px] px-4 rounded-[10px] border border-garis bg-putih text-sm font-bold text-teks-redup opacity-50 inline-flex items-center justify-center cursor-not-allowed">
          Sebelumnya
        </span>
      )}

      <div className="flex items-center gap-1.5">
        {Array.from({ length: totalPages }).map((_, idx) => {
          const pNum = idx + 1;
          const active = pNum === page;
          return (
            <Link
              key={pNum}
              href={buildPageHref(pNum)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] rounded-[10px] text-sm font-bold tabular-nums inline-flex items-center justify-center transition-colors ${
                active
                  ? 'bg-primer-700 text-putih'
                  : 'border border-garis bg-putih text-teks hover:bg-primer-100'
              }`}
            >
              {pNum}
            </Link>
          );
        })}
      </div>

      {page < totalPages ? (
        <Link
          href={buildPageHref(page + 1)}
          className="min-h-[44px] px-4 rounded-[10px] border border-garis bg-putih text-sm font-bold text-teks hover:bg-primer-100 inline-flex items-center justify-center"
        >
          Berikutnya
        </Link>
      ) : (
        <span className="min-h-[44px] px-4 rounded-[10px] border border-garis bg-putih text-sm font-bold text-teks-redup opacity-50 inline-flex items-center justify-center cursor-not-allowed">
          Berikutnya
        </span>
      )}
    </nav>
  );
}
