import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Sparkles, Trash2, Upload } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout.tsx';
import { FotoProduk } from '../../components/FotoProduk.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import type { ProdukAdmin, ValidationErrors } from '../../shared/types.ts';
import { validasiProduk } from '../../shared/validasi.ts';

interface FormState {
  kode_produk: string;
  nama_produk: string;
  kategori: string;
  satuan_porsi: string;
  harga_grosir: string;
  harga_eceran_normal: string;
  kuota_target: string;
  kuota_terisi: string;
  batas_po: string;
  deskripsi: string;
  foto_url: string;
  po_dibuka: boolean;
  status_aktif: boolean;
  catatan_supplier: string;
}

const INITIAL_FORM: FormState = {
  kode_produk: '',
  nama_produk: '',
  kategori: 'Kemasan',
  satuan_porsi: '',
  harga_grosir: '',
  harga_eceran_normal: '',
  kuota_target: '20',
  kuota_terisi: '0',
  batas_po: '',
  deskripsi: '',
  foto_url: '',
  po_dibuka: true,
  status_aktif: true,
  catatan_supplier: '',
};

export function AdminProdukFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [fotoError, setFotoError] = useState<string | null>(null);

  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiNotice, setAiNotice] = useState<{ tipe: 'ok' | 'err'; teks: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      setLoadError(null);
      try {
        if (isEdit && id) {
          const res = await authFetch(`/api/admin/produk/${encodeURIComponent(id)}`);
          if (res.status === 401) return;
          if (!res.ok) {
            if (active) setLoadError('Produk tidak ditemukan.');
            return;
          }
          const json = (await res.json()) as { item: ProdukAdmin };
          const p = json.item;
          if (active) {
            setForm({
              kode_produk: p.kode_produk,
              nama_produk: p.nama_produk,
              kategori: p.kategori,
              satuan_porsi: p.satuan_porsi,
              harga_grosir: String(p.harga_grosir),
              harga_eceran_normal:
                p.harga_eceran_normal !== null ? String(p.harga_eceran_normal) : '',
              kuota_target: String(p.kuota_target),
              kuota_terisi: String(p.kuota_terisi),
              batas_po: p.batas_po ?? '',
              deskripsi: p.deskripsi ?? '',
              foto_url: p.foto_url ?? '',
              po_dibuka: p.po_dibuka,
              status_aktif: p.status_aktif,
              catatan_supplier: p.catatan_supplier ?? '',
            });
          }
        } else {
          const res = await authFetch('/api/admin/produk/next-code');
          if (res.ok) {
            const json = (await res.json()) as { nextCode: string };
            if (active) {
              setForm((prev) => ({ ...prev, kode_produk: json.nextCode }));
            }
          }
        }
      } catch {
        if (active) setLoadError('Gagal memuat formulir produk.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [isEdit, id, authFetch]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFotoError(null);

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setFotoError('Foto harus berformat JPEG, PNG, atau WebP.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFotoError('Ukuran foto maksimal 2 MB.');
      e.target.value = '';
      return;
    }

    const fd = new FormData();
    fd.append('foto', file);

    setUploadingFoto(true);
    try {
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setFotoError(json.error || 'Gagal mengunggah foto.');
        return;
      }
      updateField('foto_url', json.url);
    } catch {
      setFotoError('Gagal terhubung saat mengunggah foto.');
    } finally {
      setUploadingFoto(false);
      e.target.value = '';
    }
  };

  const handleGenerateAi = async () => {
    setAiNotice(null);
    if (!form.nama_produk.trim() || !form.satuan_porsi.trim()) {
      setAiNotice({
        tipe: 'err',
        teks: 'Isi Nama Bahan Baku dan Satuan Porsi terlebih dahulu sebelum membuat deskripsi AI.',
      });
      return;
    }

    setGeneratingAi(true);
    try {
      // Strictly send ONLY nama_produk, kategori, satuan_porsi — NEVER catatan_supplier
      const res = await authFetch('/api/admin/ai-deskripsi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_produk: form.nama_produk,
          kategori: form.kategori,
          satuan_porsi: form.satuan_porsi,
        }),
      });
      const json = (await res.json()) as { deskripsi?: string; error?: string };
      if (!res.ok || !json.deskripsi) {
        setAiNotice({
          tipe: 'err',
          teks:
            json.error ||
            'Layanan AI sedang tidak tersedia. Silakan ketik deskripsi secara manual.',
        });
        return;
      }
      updateField('deskripsi', json.deskripsi);
      setAiNotice({
        tipe: 'ok',
        teks: 'Deskripsi berhasil dibuat AI. Periksa dan sunting bila perlu sebelum disimpan.',
      });
    } catch {
      setAiNotice({
        tipe: 'err',
        teks: 'Koneksi lambat atau terputus. Anda tetap bisa menulis deskripsi secara manual.',
      });
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const check = validasiProduk(form);
    if (!check.valid || !check.parsed) {
      setErrors(check.errors);
      setSubmitError('Periksa kembali kolom yang masih memiliki galat.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isEdit ? `/api/admin/produk/${id}` : '/api/admin/produk';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await authFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(check.parsed),
      });
      const json = (await res.json()) as {
        error?: string;
        errors?: ValidationErrors;
      };

      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        setSubmitError(json.error || 'Gagal menyimpan produk.');
        return;
      }

      navigate('/admin', { replace: true });
    } catch {
      setSubmitError('Gagal terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div>
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 rounded-[10px] text-sm font-bold text-primer-700 hover:bg-primer-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke dashboard</span>
        </Link>
      </div>

      <div className="max-w-2xl space-y-5">
        <h1 className="text-[24px] font-extrabold text-primer-900">
          {isEdit ? 'Ubah Produk Patungan' : 'Tambah Produk Patungan'}
        </h1>

        {loading ? (
          <div className="bg-putih border border-garis rounded-[12px] p-6 space-y-4 animate-pulse">
            <div className="h-10 bg-jejak rounded" />
            <div className="h-10 bg-jejak rounded" />
            <div className="h-24 bg-jejak rounded" />
          </div>
        ) : loadError ? (
          <div className="bg-putih border border-garis rounded-[12px] p-6 space-y-3">
            <p className="text-sm font-bold text-bahaya-700">{loadError}</p>
            <Link
              to="/admin"
              className="inline-flex items-center min-h-[44px] px-4 rounded-[10px] border border-primer-700 text-primer-700 text-sm font-bold"
            >
              Kembali ke daftar
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-putih border border-garis rounded-[12px] p-5 md:p-6 space-y-5"
          >
            {submitError && (
              <div
                role="alert"
                className="rounded-[10px] bg-bahaya-100 border border-bahaya-700/30 px-3.5 py-2.5 text-sm font-medium text-bahaya-700"
              >
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="kode_produk" className="block text-sm font-bold text-teks mb-1.5">
                  Kode Produk
                </label>
                <input
                  id="kode_produk"
                  type="text"
                  value={form.kode_produk}
                  onChange={(e) => updateField('kode_produk', e.target.value.toUpperCase())}
                  placeholder="GB-011"
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {errors.kode_produk && (
                  <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.kode_produk}</p>
                )}
              </div>

              <div>
                <label htmlFor="kategori" className="block text-sm font-bold text-teks mb-1.5">
                  Kategori
                </label>
                <input
                  id="kategori"
                  type="text"
                  value={form.kategori}
                  onChange={(e) => updateField('kategori', e.target.value)}
                  placeholder="Kemasan, Kopi, Susu & Krimer"
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {errors.kategori && (
                  <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.kategori}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="nama_produk" className="block text-sm font-bold text-teks mb-1.5">
                Nama Bahan Baku
              </label>
              <input
                id="nama_produk"
                type="text"
                value={form.nama_produk}
                onChange={(e) => updateField('nama_produk', e.target.value)}
                placeholder="Contoh: Cup Plastik PP 16 oz Polos + Tutup"
                className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
              />
              {errors.nama_produk && (
                <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.nama_produk}</p>
              )}
            </div>

            <div>
              <label htmlFor="satuan_porsi" className="block text-sm font-bold text-teks mb-1.5">
                Satuan Porsi
              </label>
              <input
                id="satuan_porsi"
                type="text"
                value={form.satuan_porsi}
                onChange={(e) => updateField('satuan_porsi', e.target.value)}
                placeholder="Contoh: 1 Pack (100 pcs)"
                className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
              />
              {errors.satuan_porsi && (
                <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.satuan_porsi}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="harga_grosir" className="block text-sm font-bold text-teks mb-1.5">
                  Harga Patungan Grosir (Rp)
                </label>
                <input
                  id="harga_grosir"
                  type="number"
                  min={0}
                  step="1"
                  value={form.harga_grosir}
                  onChange={(e) => updateField('harga_grosir', e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks tabular-nums focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {errors.harga_grosir && (
                  <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.harga_grosir}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="harga_eceran_normal"
                  className="block text-sm font-bold text-teks mb-1.5"
                >
                  Harga Eceran Pembanding (Opsional)
                </label>
                <input
                  id="harga_eceran_normal"
                  type="number"
                  min={0}
                  step="1"
                  value={form.harga_eceran_normal}
                  onChange={(e) => updateField('harga_eceran_normal', e.target.value)}
                  placeholder="Kosongkan jika tidak ada"
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks tabular-nums focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {errors.harga_eceran_normal && (
                  <p className="mt-1 text-xs font-medium text-bahaya-700">
                    {errors.harga_eceran_normal}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="kuota_target" className="block text-sm font-bold text-teks mb-1.5">
                  Kuota Target
                </label>
                <input
                  id="kuota_target"
                  type="number"
                  min={1}
                  step="1"
                  value={form.kuota_target}
                  onChange={(e) => updateField('kuota_target', e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks tabular-nums focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {errors.kuota_target && (
                  <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.kuota_target}</p>
                )}
              </div>

              <div>
                <label htmlFor="kuota_terisi" className="block text-sm font-bold text-teks mb-1.5">
                  Kuota Terisi
                </label>
                <input
                  id="kuota_terisi"
                  type="number"
                  min={0}
                  step="1"
                  value={form.kuota_terisi}
                  onChange={(e) => updateField('kuota_terisi', e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks tabular-nums focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {errors.kuota_terisi && (
                  <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.kuota_terisi}</p>
                )}
              </div>

              <div>
                <label htmlFor="batas_po" className="block text-sm font-bold text-teks mb-1.5">
                  Tanggal Batas PO
                </label>
                <input
                  id="batas_po"
                  type="date"
                  value={form.batas_po}
                  onChange={(e) => updateField('batas_po', e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {errors.batas_po && (
                  <p className="mt-1 text-xs font-medium text-bahaya-700">{errors.batas_po}</p>
                )}
              </div>
            </div>

            {/* Foto Produk */}
            <div className="space-y-2.5 pt-2 border-t border-jejak">
              <label className="block text-sm font-bold text-teks">
                Foto Produk (JPEG, PNG, atau WebP, maks. 2 MB)
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="rounded-[12px] border border-garis overflow-hidden">
                  <FotoProduk
                    fotoUrl={form.foto_url || null}
                    alt={form.nama_produk || 'Pratinjau foto produk'}
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-sm font-bold cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploadingFoto ? 'Mengunggah...' : 'Pilih & Unggah Foto'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingFoto}
                      onChange={handleFileSelect}
                      className="sr-only"
                    />
                  </label>

                  {form.foto_url && (
                    <div>
                      <button
                        type="button"
                        onClick={() => updateField('foto_url', '')}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[10px] text-xs font-bold text-bahaya-700 hover:bg-bahaya-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>Hapus foto</span>
                      </button>
                    </div>
                  )}

                  {fotoError && (
                    <p className="text-xs font-medium text-bahaya-700">{fotoError}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Deskripsi & AI */}
            <div className="space-y-2 pt-2 border-t border-jejak">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="deskripsi" className="block text-sm font-bold text-teks">
                  Deskripsi Publik
                </label>
                <button
                  type="button"
                  onClick={handleGenerateAi}
                  disabled={generatingAi}
                  className="min-h-[44px] px-3.5 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{generatingAi ? 'Menyusun deskripsi...' : 'Buat Deskripsi dengan AI'}</span>
                </button>
              </div>

              <textarea
                id="deskripsi"
                rows={4}
                value={form.deskripsi}
                onChange={(e) => updateField('deskripsi', e.target.value)}
                placeholder="Jelaskan ukuran, kemasan, dan kegunaan bahan baku untuk pembeli..."
                className="w-full p-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
              />

              {aiNotice && (
                <p
                  className={`text-xs font-medium ${
                    aiNotice.tipe === 'ok' ? 'text-sukses-700' : 'text-waspada-700'
                  }`}
                >
                  {aiNotice.teks}
                </p>
              )}
            </div>

            {/* Saklar PO & Aktif */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-jejak">
              <label className="flex items-center gap-3 p-3 rounded-[10px] border border-garis cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={form.po_dibuka}
                  onChange={(e) => updateField('po_dibuka', e.target.checked)}
                  className="w-5 h-5 accent-primer-700"
                />
                <span className="text-sm font-bold text-teks">PO Dibuka</span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-[10px] border border-garis cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={form.status_aktif}
                  onChange={(e) => updateField('status_aktif', e.target.checked)}
                  className="w-5 h-5 accent-primer-700"
                />
                <span className="text-sm font-bold text-teks">Tampilkan di Katalog</span>
              </label>
            </div>

            {/* Catatan Supplier Privat */}
            <div className="rounded-[12px] bg-kertas border border-garis p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="catatan_supplier" className="text-sm font-bold text-teks">
                  Catatan Internal Supplier
                </label>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-perunggu-100 text-perunggu-800">
                  Privat
                </span>
              </div>
              <textarea
                id="catatan_supplier"
                rows={3}
                value={form.catatan_supplier}
                onChange={(e) => updateField('catatan_supplier', e.target.value)}
                placeholder="Nama supplier, nomor kontak, harga modal, atau catatan pengiriman internal..."
                className="w-full p-3 rounded-[10px] border border-garis bg-putih text-sm text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
              />
              <p className="text-xs text-teks-redup">
                Kolom ini khusus admin. Tidak ditampilkan di katalog publik, pesan WhatsApp, dan tidak dikirim ke layanan AI.
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
              <Link
                to="/admin"
                className="min-h-[44px] px-5 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-sm font-bold inline-flex items-center justify-center"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={submitting || uploadingFoto}
                className="min-h-[44px] px-6 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
