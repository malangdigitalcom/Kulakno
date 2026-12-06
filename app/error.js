"use client";

// K-09: batas error umum. Tidak menampilkan pesan atau stack trace ke pengunjung.
export default function Error({ reset }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">Terjadi kendala</h1>
      <p className="mt-2 text-sm text-gray-600">Halaman ini belum bisa dimuat. Silakan coba lagi.</p>
      <button type="button" onClick={() => reset()} className="mt-6 inline-flex items-center rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700">Coba lagi</button>
    </div>
  );
}
