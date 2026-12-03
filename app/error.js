'use client';

export default function ErrorPage({ reset }) {
  return (
    <div className="min-h-screen bg-kertas flex items-center justify-center p-4">
      <main className="w-full max-w-md bg-putih border border-garis rounded-[12px] p-6 text-center space-y-4">
        <h1 className="text-xl font-extrabold text-primer-900">
          Gagal memuat data
        </h1>
        <p className="text-sm text-teks-redup leading-relaxed">
          Periksa koneksi Anda, lalu coba lagi.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer"
        >
          Muat ulang
        </button>
      </main>
    </div>
  );
}
