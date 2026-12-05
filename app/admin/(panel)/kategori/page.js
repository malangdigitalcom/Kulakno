import { supabaseAdmin } from "@/lib/supabase/admin";
import KategoriBaris from "./KategoriBaris";
import FormTambah from "./FormTambah";

export const metadata = { title: "Kategori — Admin Kulakno" };

export default async function Kategori() {
  const db = supabaseAdmin();
  const [{ data: kat }, { data: produk }] = await Promise.all([db.from("kategori").select("id, nama").order("nama"), db.from("produk").select("kategori_id")]);
  const hitung = {};
  (produk ?? []).forEach((p) => { hitung[p.kategori_id] = (hitung[p.kategori_id] || 0) + 1; });
  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-xl font-bold">Kelola Kategori</h1>
      <FormTambah />
      <ul className="divide-y rounded-xl border bg-white">{(kat ?? []).map((k) => <KategoriBaris key={k.id} k={k} jumlah={hitung[k.id] || 0} />)}</ul>
    </div>
  );
}
