import Link from "next/link";

// US-28
export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl">🔍</p>
      <h1 className="mt-3 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-1 text-gray-500">Produk atau halaman yang Anda cari tidak ada atau sudah tidak aktif.</p>
      <Link href="/" className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white">Kembali ke beranda Kulakno</Link>
    </div>
  );
}
