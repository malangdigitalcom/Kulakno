import { supabaseAdmin } from "@/lib/supabase/admin";
import KategoriBaris from "./KategoriBaris";
import FormTambah from "./FormTambah";

export const metadata = { title: "Kategori — Admin Kulakno" };

export default async function Kategori() {
  const db = supabaseAdmin();
  const [{ data: kat }, { data: produk }] = await Promise.all([
    db.from("kategori").select("id, nama").order("nama"),
    db.from("produk").select("kategori_id"),
  ]);
  const hitung = {};
  (produk ?? []).forEach((p) => { hitung[p.kategori_id] = (hitung[p.kategori_id] || 0) + 1; });
  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Pengelompokan katalog</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Kelola Kategori</h1>
      </div>
      <FormTambah />
      <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {(kat ?? []).map((k) => <KategoriBaris key={k.id} k={k} jumlah={hitung[k.id] || 0} />)}
        {(kat ?? []).length === 0 && <li className="p-5 text-center text-sm text-gray-500">Belum ada kategori.</li>}
      </ul>
    </div>
  );
}
