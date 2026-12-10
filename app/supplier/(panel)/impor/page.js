import FormImporSupplier from "./FormImpor";

export const metadata = { title: "Impor CSV Produk — Portal Supplier Kulakno" };

export default function ImporSupplier() {
  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Input massal</p>
        <h1 className="mt-0.5 font-display text-2xl font-bold text-gray-900">Impor Produk Supplier (CSV)</h1>
      </div>
      <p className="text-sm leading-relaxed text-gray-600">
        Kolom: <code>nama, kategori, harga, harga_normal, slot_total, deskripsi</code>. Wajib: <b>nama</b> &amp; <b>harga</b>. Nama supplier diisi otomatis sesuai akun Anda.
      </p>
      <pre className="overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-3.5 font-mono text-xs text-gray-800">{`nama,kategori,harga,harga_normal,slot_total,deskripsi
Gula Pasir 50 kg,Bahan Pokok,640000,690000,10,"Karung 50 kg, gula kristal putih"`}</pre>
      <FormImporSupplier />
    </div>
  );
}
