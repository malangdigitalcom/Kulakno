'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { RotateCcw, Search } from 'lucide-react';

export function PencarianFilter({ categories = [] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const qParam = searchParams.get('q') ?? '';
  const kategoriParam = searchParams.get('kategori') ?? '';
  const statusParam = searchParams.get('status') ?? '';

  const [searchInput, setSearchInput] = useState(qParam);

  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== qParam) {
        const next = new URLSearchParams(searchParams.toString());
        if (trimmed) next.set('q', trimmed);
        else next.delete('q');
        next.delete('page');
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}#katalog-patungan` : `${pathname}#katalog-patungan`, {
          scroll: false,
        });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, qParam, pathname, router, searchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}#katalog-patungan` : `${pathname}#katalog-patungan`, {
      scroll: false,
    });
  };

  const handleReset = () => {
    setSearchInput('');
    router.push(`${pathname}#katalog-patungan`, { scroll: false });
  };

  const hasFilter = Boolean(qParam || kategoriParam || statusParam);

  return (
    <div
      role="search"
      aria-label="Pencarian dan filter katalog"
      className="bg-putih border border-garis rounded-[12px] p-4 space-y-3"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5">
          <label htmlFor="cari-produk" className="block text-xs font-bold text-teks mb-1.5">
            Cari bahan baku
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-teks-redup absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="cari-produk"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Contoh: cup plastik, kopi, gula aren..."
              className="w-full h-11 pl-10 pr-3 rounded-[10px] border border-garis bg-putih text-sm text-teks placeholder:text-teks-redup/70 focus:outline-none focus:ring-2 focus:ring-primer-700"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="filter-kategori" className="block text-xs font-bold text-teks mb-1.5">
            Kategori
          </label>
          <select
            id="filter-kategori"
            value={kategoriParam}
            onChange={(e) => updateParam('kategori', e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-sm text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
          >
            <option value="">Semua Kategori</option>
            {categories.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-status" className="block text-xs font-bold text-teks mb-1.5">
            Status PO
          </label>
          <select
            id="filter-status"
            value={statusParam}
            onChange={(e) => updateParam('status', e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-sm text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
          >
            <option value="">Semua Status</option>
            <option value="dibuka">Dibuka</option>
            <option value="penuh_ditutup">Penuh / Ditutup</option>
          </select>
        </div>

        <div className="md:col-span-2 flex items-end">
          <button
            type="button"
            onClick={handleReset}
            disabled={!hasFilter}
            className="w-full min-h-[44px] px-3 rounded-[10px] border border-garis text-sm font-bold text-teks hover:bg-kertas disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
