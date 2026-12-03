'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';
import {
  formatRupiah,
  formatTanggalSingkat,
  hariIni,
  selisihHariPo,
  statusPo,
} from '../lib/hitung';
import {
  bukaTutupPoAction,
  hapusProdukAction,
  ubahStatusAktifAction,
} from '../app/admin/(terlindungi)/actions';
import { KontrolKuota } from './KontrolKuota';
import { StatusPoBadge } from './StatusPoBadge';
import { DialogHapusProduk } from './DialogHapusProduk';

export function TabelProdukAdmin({ initialItems }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const today = hariIni();

  const handleQuotaUpdated = (produkId, newTerisi) => {
    setItems((prev) =>
      prev.map((p) => (p.id === produkId ? { ...p, kuota_terisi: newTerisi } : p))
    );
  };

  const handleTogglePo = async (produk) => {
    const nextVal = !produk.po_dibuka;
    const res = await bukaTutupPoAction(produk.id, nextVal);
    if (!res.ok) {
      if (res.status === 401) router.push('/admin/login?pesan=sesi_berakhir');
      if (res.status === 403) router.push('/admin/password');
      return;
    }
    setItems((prev) =>
      prev.map((p) => (p.id === produk.id ? { ...p, po_dibuka: res.po_dibuka } : p))
    );
    router.refresh();
  };

  const handleToggleAktif = async (produk) => {
    const nextVal = !produk.status_aktif;
    const res = await ubahStatusAktifAction(produk.id, nextVal);
    if (!res.ok) {
      if (res.status === 401) router.push('/admin/login?pesan=sesi_berakhir');
      if (res.status === 403) router.push('/admin/password');
      return;
    }
    setItems((prev) =>
      prev.map((p) => (p.id === produk.id ? { ...p, status_aktif: res.status_aktif } : p))
    );
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await hapusProdukAction(deleteTarget.id);
      if (!res.ok) {
        if (res.status === 401) router.push('/admin/login?pesan=sesi_berakhir');
        if (res.status === 403) router.push('/admin/password');
        return;
      }
      setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      {/* Mobile Stacked Cards (< md) */}
      <div className="md:hidden space-y-3">
        {items.map((item) => {
          const st = statusPo(item, today);
          const diff = selisihHariPo(item.batas_po, today);
          const hampirTutup = st === 'dibuka' && diff !== null && diff >= 0 && diff < 3;

          return (
            <article
              key={item.id}
              className="bg-putih border border-garis rounded-[12px] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-teks-redup">
                    <span className="font-bold text-primer-700">{item.kode_produk}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.kategori}</span>
                  </div>
                  <h2 className="text-base font-bold text-teks">{item.nama_produk}</h2>
                  <p className="text-sm font-bold text-primer-700 tabular-nums">
                    {formatRupiah(item.harga_grosir)} / {item.satuan_porsi}
                  </p>
                </div>
                <StatusPoBadge status={st} />
              </div>

              <div className="text-xs text-teks-redup flex items-center justify-between gap-2 flex-wrap">
                <span>Batas PO: {formatTanggalSingkat(item.batas_po)}</span>
                {hampirTutup && (
                  <span className="font-bold text-perunggu-800">
                    Segera tutup ({diff === 0 ? 'hari ini' : `${diff} hari lagi`})
                  </span>
                )}
              </div>

              <div className="pt-2 border-t border-jejak">
                <p className="text-xs font-bold text-teks mb-1.5">Kuota Terisi</p>
                <KontrolKuota
                  produkId={item.id}
                  kuotaTerisi={item.kuota_terisi}
                  kuotaTarget={item.kuota_target}
                  onUpdated={(val) => handleQuotaUpdated(item.id, val)}
                />
              </div>

              <div className="pt-2 border-t border-jejak grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTogglePo(item)}
                  className="min-h-[44px] px-3 rounded-[10px] border border-garis bg-putih hover:bg-kertas text-xs font-bold text-teks cursor-pointer"
                >
                  {item.po_dibuka ? 'Tutup PO Manual' : 'Buka PO Manual'}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleAktif(item)}
                  className={`min-h-[44px] px-3 rounded-[10px] border text-xs font-bold cursor-pointer ${
                    item.status_aktif
                      ? 'border-sukses-700/30 bg-sukses-100 text-sukses-700'
                      : 'border-garis bg-jejak text-teks-redup'
                  }`}
                >
                  {item.status_aktif ? 'Aktif di Katalog' : 'Disembunyikan'}
                </button>
              </div>

              <div className="rounded-[10px] bg-kertas border border-garis p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-teks">
                    Catatan Internal Supplier
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-perunggu-100 text-perunggu-800">
                    Privat
                  </span>
                </div>
                <p className="text-xs text-teks-redup break-words">
                  {item.catatan_supplier || 'Belum ada catatan.'}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Link
                  href={`/admin/produk/${item.id}/ubah`}
                  className="flex-1 min-h-[44px] px-3 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-sm font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Pencil className="w-4 h-4" aria-hidden="true" />
                  <span>Ubah</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="min-h-[44px] px-4 rounded-[10px] bg-bahaya-100 text-bahaya-700 hover:bg-bahaya-700 hover:text-putih text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden md:block bg-putih border border-garis rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-garis bg-kertas text-xs font-bold text-teks-redup">
              <th className="py-3.5 px-4">Produk</th>
              <th className="py-3.5 px-4">Kuota Terisi</th>
              <th className="py-3.5 px-4">Status &amp; Batas PO</th>
              <th className="py-3.5 px-4">
                <div className="inline-flex items-center gap-1.5">
                  <span>Catatan Internal Supplier</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-perunggu-100 text-perunggu-800">
                    Privat
                  </span>
                </div>
              </th>
              <th className="py-3.5 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jejak text-sm">
            {items.map((item) => {
              const st = statusPo(item, today);
              const diff = selisihHariPo(item.batas_po, today);
              const hampirTutup = st === 'dibuka' && diff !== null && diff >= 0 && diff < 3;

              return (
                <tr key={item.id} className="align-top hover:bg-kertas/50">
                  <td className="py-4 px-4 max-w-[240px]">
                    <div className="text-xs font-bold text-primer-700">{item.kode_produk}</div>
                    <div className="font-bold text-teks mt-0.5">{item.nama_produk}</div>
                    <div className="text-xs text-teks-redup mt-0.5">
                      {item.kategori} · {formatRupiah(item.harga_grosir)}
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <KontrolKuota
                      produkId={item.id}
                      kuotaTerisi={item.kuota_terisi}
                      kuotaTarget={item.kuota_target}
                      onUpdated={(val) => handleQuotaUpdated(item.id, val)}
                    />
                  </td>

                  <td className="py-4 px-4 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusPoBadge status={st} />
                      {hampirTutup && (
                        <span className="text-xs font-bold text-perunggu-800">
                          {diff === 0 ? 'Tutup hari ini' : `${diff} hari lagi`}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-teks-redup">
                      Batas: {formatTanggalSingkat(item.batas_po)}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleTogglePo(item)}
                        className="min-h-[36px] px-2.5 rounded-[8px] border border-garis bg-putih hover:bg-kertas text-xs font-bold text-teks cursor-pointer"
                      >
                        {item.po_dibuka ? 'Tutup PO' : 'Buka PO'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleAktif(item)}
                        className={`min-h-[36px] px-2.5 rounded-[8px] border text-xs font-bold cursor-pointer ${
                          item.status_aktif
                            ? 'border-sukses-700/30 bg-sukses-100 text-sukses-700'
                            : 'border-garis bg-jejak text-teks-redup'
                        }`}
                      >
                        {item.status_aktif ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </div>
                  </td>

                  <td className="py-4 px-4 max-w-[240px]">
                    <p className="text-xs text-teks-redup leading-relaxed break-words">
                      {item.catatan_supplier || '—'}
                    </p>
                  </td>

                  <td className="py-4 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/produk/${item.id}/ubah`}
                        aria-label={`Ubah ${item.nama_produk}`}
                        className="min-h-[44px] px-3 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ubah</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Hapus ${item.nama_produk}`}
                        className="min-h-[44px] px-3 rounded-[10px] bg-bahaya-100 text-bahaya-700 hover:bg-bahaya-700 hover:text-putih text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {deleteTarget && (
        <DialogHapusProduk
          namaProduk={deleteTarget.nama_produk}
          deleting={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </>
  );
}
