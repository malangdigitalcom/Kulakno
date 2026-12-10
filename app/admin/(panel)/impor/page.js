import FormImpor from "./FormImpor";

export const metadata = { title: "Impor CSV — Admin Kulakno" };

export default function Impor() {
  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Input massal</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Impor Penawaran Supplier (CSV)</h1>
      </div>
      <p className="text-sm leading-relaxed text-gray-600">
        Kolom: <code>nama, kategori, harga, harga_normal, supplier, slot_total, deskripsi</code>. Wajib: <b>nama</b> &amp; <b>harga</b>. Kategori harus sudah ada. Baris yang salah dilaporkan beserta nomor barisnya; baris valid tetap disimpan.
      </p>
      <pre className="overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-3.5 font-mono text-xs text-gray-800">{`nama,kategori,harga,harga_normal,supplier,slot_total,deskripsi
Gula Pasir 50 kg,Bahan Pokok,640000,690000,PT Manis,10,"Karung 50 kg, gula kristal putih"`}</pre>
      <FormImpor />
    </div>
  );
}
