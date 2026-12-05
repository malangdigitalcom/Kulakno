import FormImpor from "./FormImpor";

export const metadata = { title: "Impor CSV — Admin Kulakno" };

export default function Impor() {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Impor Penawaran Supplier (CSV)</h1>
      <p className="text-sm text-gray-600">Kolom: <code>nama, kategori, harga, harga_normal, supplier, slot_total, deskripsi</code>. Wajib: <b>nama</b> & <b>harga</b>. Kategori harus sudah ada. Baris yang salah dilaporkan beserta nomor barisnya; baris valid tetap disimpan.</p>
      <pre className="overflow-x-auto rounded bg-gray-50 p-3 text-xs">{`nama,kategori,harga,harga_normal,supplier,slot_total,deskripsi
Gula Pasir 50 kg,Bahan Pokok,640000,690000,PT Manis,10,"Karung 50 kg, gula kristal putih"`}</pre>
      <FormImpor />
    </div>
  );
}
