import { useEffect, useRef } from 'react';

interface DialogHapusProdukProps {
  namaProduk: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DialogHapusProduk({
  namaProduk,
  deleting,
  onCancel,
  onConfirm,
}: DialogHapusProdukProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Initial focus on Batal button per DESIGN.md
    cancelBtnRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-hapus-judul"
    >
      <div className="w-full max-w-md bg-putih border border-garis rounded-[12px] p-6 space-y-4">
        <h2 id="dialog-hapus-judul" className="text-lg font-bold text-primer-900">
          Hapus produk &ldquo;{namaProduk}&rdquo;?
        </h2>
        <p className="text-sm text-teks-redup leading-relaxed">
          Produk beserta foto yang diunggah akan dihapus permanen dari daftar. Jika hanya ingin menyembunyikan dari katalog, gunakan saklar status aktif.
        </p>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-[10px] border border-primer-700 bg-putih text-primer-700 hover:bg-primer-100 text-sm font-bold transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="min-h-[44px] px-4 rounded-[10px] bg-bahaya-700 hover:opacity-90 text-putih text-sm font-bold transition-opacity cursor-pointer disabled:opacity-60"
          >
            {deleting ? 'Menghapus...' : 'Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}
