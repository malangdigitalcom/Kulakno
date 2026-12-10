import Link from "next/link";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Produk Dikelola Supplier — Admin Kulakno" };

function InfoPindah({ judul }) {
  return (
    <div className="max-w-xl space-y-4 rounded-xl border border-gray-200 bg-white p-5">
      <div>
        <p className="text-xs font-medium text-emerald-700">Pemisahan peran Kulakno</p>
        <h1 className="mt-1 font-display text-xl font-bold text-gray-900">{judul}</h1>
      </div>
      <p className="text-sm leading-relaxed text-gray-600">
        Penambahan, perubahan detail, varian, dan impor produk kini dikelola langsung oleh masing-masing mitra Supplier melalui{" "}
        <span className="font-semibold text-gray-900">Portal Supplier</span>. Admin Kulakno berfokus pada verifikasi UMKM &amp; Supplier, pengelolaan PO, pengiriman, serta moderasi tayangan produk.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50"
        >
          <Ikon nama="kiri" className="h-4 w-4" />
          <span>Kembali ke Dashboard</span>
        </Link>
        <Link
          href="/admin/supplier"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          <Ikon nama="toko" className="h-4 w-4" />
          <span>Kelola Supplier</span>
        </Link>
      </div>
    </div>
  );
}

export default function ProdukBaruAdminNotice() {
  return <InfoPindah judul="Tambah Produk Dipindahkan ke Portal Supplier" />;
}
