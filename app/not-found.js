import Link from "next/link";
import Ikon from "@/components/Ikon";

// US-28
export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-gray-200 bg-white text-emerald-700"><Ikon nama="cari" className="h-6 w-6" /></span>
      <h1 className="mt-3 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-1 text-gray-500">Produk atau halaman yang Anda cari tidak ada atau sudah tidak aktif.</p>
      <Link href="/" className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white">Kembali ke beranda Kulakno</Link>
    </div>
  );
}
