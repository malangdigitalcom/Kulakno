import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE, rupiah } from "@/lib/format";
import FormVarian from "./FormVarian";
import { hapusVarian } from "./actions";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Varian Produk — Admin Kulakno" };

export default async function Varian({ params }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const db = supabaseAdmin();
  const { data: p } = await db.from("produk").select("id, nama").eq("id", id).maybeSingle();
  if (!p) notFound();
  const { data: v } = await db.from("produk_varian").select("id, nama, harga").eq("produk_id", id).order("harga");
  return (
    <div className="max-w-xl space-y-4">
      <div>
        <Link href="/admin" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Produk</span>
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Varian Produk</h1>
        <p className="mt-0.5 text-sm text-gray-600">{p.nama}</p>
      </div>
      <FormVarian produkId={id} />
      <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {(v ?? []).map((x) => (
          <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-sm">
            <div>
              <span className="font-medium text-gray-900">{x.nama}</span>
              <span className="ml-2 font-mono font-semibold tabular-nums text-emerald-700">{rupiah(x.harga)}</span>
            </div>
            <form action={hapusVarian}>
              <input type="hidden" name="id" value={x.id} />
              <input type="hidden" name="produk_id" value={id} />
              <button className="inline-flex min-h-8 items-center rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50">
                Hapus
              </button>
            </form>
          </li>
        ))}
        {(v ?? []).length === 0 && (
          <li className="p-4 text-sm text-gray-500">Belum ada varian (harga mengikuti harga produk).</li>
        )}
      </ul>
    </div>
  );
}
