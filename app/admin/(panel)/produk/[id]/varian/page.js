import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE, rupiah } from "@/lib/format";
import FormVarian from "./FormVarian";
import { hapusVarian } from "./actions";

export const metadata = { title: "Varian Produk — Admin Kulakno" };

export default async function Varian({ params }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const db = supabaseAdmin();
  const { data: p } = await db.from("produk").select("id, nama").eq("id", id).maybeSingle();
  if (!p) notFound();
  const { data: v } = await db.from("produk_varian").select("id, nama, harga").eq("produk_id", id).order("harga");
  return (
    <div className="max-w-xl space-y-3">
      <h1 className="text-xl font-bold">Varian / harga bertingkat: {p.nama}</h1>
      <FormVarian produkId={id} />
      <ul className="divide-y rounded-xl border bg-white">
        {(v ?? []).map((x) => (
          <li key={x.id} className="flex items-center gap-2 p-3 text-sm"><span className="mr-auto">{x.nama} — {rupiah(x.harga)}</span>
            <form action={hapusVarian}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="produk_id" value={id} /><button className="rounded border border-red-300 px-2 py-1 text-red-700">Hapus</button></form></li>
        ))}
        {(v ?? []).length === 0 && <li className="p-3 text-sm text-gray-500">Belum ada varian (harga mengikuti harga produk).</li>}
      </ul>
    </div>
  );
}
