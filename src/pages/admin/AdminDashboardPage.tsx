import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout.tsx';
import { DialogHapusProduk } from '../../components/DialogHapusProduk.tsx';
import { KontrolKuota } from '../../components/KontrolKuota.tsx';
import { StatusPoBadge } from '../../components/StatusPoBadge.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  formatRupiah,
  formatTanggalSingkat,
  hariIni,
  selisihHariPo,
  statusPo,
} from '../../shared/hitung.ts';
import type { ProdukAdmin, RingkasanDashboard } from '../../shared/types.ts';

export function AdminDashboardPage() {
  const { authFetch } = useAuth();
  const [items, setItems] = useState<ProdukAdmin[]>([]);
  const [summary, setSummary] = useState<RingkasanDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProdukAdmin | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/produk');
      if (res.status === 401) return;
      if (!res.ok) throw new Error('Gagal memuat');
      const json = (await res.json()) as {
        items: ProdukAdmin[];
        summary: RingkasanDashboard;
      };
      setItems(json.items);
      setSummary(json.summary);
    } catch {
      setError('Gagal memuat daftar produk. Periksa koneksi Anda lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const recomputeSummary = (list: ProdukAdmin[]): RingkasanDashboard => {
    const today = hariIni();
    let poDibuka = 0;
    let poPenuh = 0;
    let segeraTutup = 0;
    for (const item of list) {
      const st = statusPo(item, today);
      if (st === 'dibuka') poDibuka += 1;
      if (st === 'penuh') poPenuh += 1;
      const diff = selisihHariPo(item.batas_po, today);
      if (st === 'dibuka' && diff !== null && diff >= 0 && diff < 3) {
        segeraTutup += 1;
      }
    }
    return {
      totalProduk: list.length,
      poDibuka,
      poPenuh,
      segeraTutup,
    };
  };

  const handleQuotaUpdated = (produkId: number, newTerisi: number) => {
    setItems((prev) => {
      const next = prev.map((p) =>
        p.id === produkId ? { ...p, kuota_terisi: newTerisi } : p
      );
      setSummary(recomputeSummary(next));
      return next;
    });
  };

  const handleTogglePo = async (produk: ProdukAdmin) => {
    try {
      const res = await authFetch(`/api/admin/produk/${produk.id}/po`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ po_dibuka: !produk.po_dibuka }),
      });
      if (!res.ok) return;
      const json = (await res.json()) as { item: ProdukAdmin };
      setItems((prev) => {
        const next = prev.map((p) => (p.id === produk.id ? json.item : p));
        setSummary(recomputeSummary(next));
        return next;
      });
    } catch {
      // ignore transient network failure
    }
  };

  const handleToggleAktif = async (produk: ProdukAdmin) => {
    try {
      const res = await authFetch(`/api/admin/produk/${produk.id}/aktif`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status_aktif: !produk.status_aktif }),
      });
      if (!res.ok) return;
      const json = (await res.json()) as { item: ProdukAdmin };
      setItems((prev) => {
        const next = prev.map((p) => (p.id === produk.id ? json.item : p));
        setSummary(recomputeSummary(next));
        return next;
      });
    } catch {
      // ignore transient network failure
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/produk/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setItems((prev) => {
          const next = prev.filter((p) => p.id !== deleteTarget.id);
          setSummary(recomputeSummary(next));
          return next;
        });
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const today = hariIni();

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-[24px] font-extrabold text-primer-900">
            Kelola Paket Patungan
          </h1>
          <p className="text-sm text-teks-redup">
            Perbarui kuota pembayaran masuk, buka/tutup PO, dan kelola catatan supplier privat.
          </p>
        </div>

        <Link
          to="/admin/produk/baru"
          className="min-h-[44px] px-4 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Produk</span>
        </Link>
      </div>

      {/* Ringkasan Dashboard */}
      {summary && (
        <section
          aria-label="Ringkasan dashboard"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div className="bg-putih border border-garis rounded-[12px] p-4 space-y-1">
            <p className="text-xs font-medium text-teks-redup">Total Produk</p>
            <p className="text-2xl font-extrabold text-primer-900 tabular-nums">
              {summary.totalProduk}
            </p>
          </div>
          <div className="bg-putih border border-garis rounded-[12px] p-4 space-y-1">
            <p className="text-xs font-medium text-teks-redup">PO Dibuka</p>
            <p className="text-2xl font-extrabold text-sukses-700 tabular-nums">
              {summary.poDibuka}
            </p>
          </div>
          <div className="bg-putih border border-garis rounded-[12px] p-4 space-y-1">
            <p className="text-xs font-medium text-teks-redup">PO Penuh</p>
            <p className="text-2xl font-extrabold text-waspada-700 tabular-nums">
              {summary.poPenuh}
            </p>
          </div>
          <div
            className={`border rounded-[12px] p-4 space-y-1 ${
              summary.segeraTutup > 0
                ? 'bg-perunggu-100 border-perunggu-600/40'
                : 'bg-putih border-garis'
            }`}
          >
            <p className="text-xs font-medium text-perunggu-800">
              Batas PO &lt; 3 Hari
            </p>
            <p className="text-2xl font-extrabold text-perunggu-800 tabular-nums">
              {summary.segeraTutup}
            </p>
          </div>
        </section>
      )}

      {loading ? (
        <div className="bg-putih border border-garis rounded-[12px] p-6 space-y-3 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 bg-jejak rounded-[10px]" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-primer-900">Gagal memuat data</h2>
          <p className="text-sm text-teks-redup">{error}</p>
          <button
            type="button"
            onClick={fetchProducts}
            className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold cursor-pointer"
          >
            Muat ulang
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-primer-900">Belum ada produk terdaftar</h2>
          <p className="text-sm text-teks-redup">
            Tambahkan paket patungan pertama untuk mulai ditampilkan di katalog publik.
          </p>
          <div>
            <Link
              to="/admin/produk/baru"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold"
            >
              Tambah Produk
            </Link>
          </div>
        </div>
      ) : (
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
                      authFetch={authFetch}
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
                      to={`/admin/produk/${item.id}/ubah`}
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
                          authFetch={authFetch}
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
                            to={`/admin/produk/${item.id}/ubah`}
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
        </>
      )}

      {deleteTarget && (
        <DialogHapusProduk
          namaProduk={deleteTarget.nama_produk}
          deleting={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </AdminLayout>
  );
}
