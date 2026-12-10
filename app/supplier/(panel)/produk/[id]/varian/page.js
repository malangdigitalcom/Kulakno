import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE, rupiah } from "@/lib/format";
import FormVarianSupplier from "./FormVarian";
import { hapusVarianSupplier } from "./actions";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Varian Produk — Portal Supplier Kulakno" };

export default async function VarianSupplier({ params }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { akun } = await requireSupplier(`/supplier/produk/${id}/varian`);
  const db = supabaseAdmin();

  const { data: p } = await db
    .from("produk")
    .select("id, nama")
    .eq("id", id)
    .eq("supplier_id", akun.id)
    .maybeSingle();
  if (!p) notFound();

  const { data: v } = await db
    .from("produk_varian")
    .select("id, nama, harga")
    .eq("produk_id", id)
    .order("harga");

  return (
    <div className="max-w-xl space-y-4">
      <div>
        <Link href="/supplier" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Produk Saya</span>
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold text-gray-900">Varian Produk</h1>
        <p className="mt-0.5 text-sm text-gray-600">{p.nama}</p>
      </div>

      <FormVarianSupplier produkId={id} />

      <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {(v ?? []).map((x) => (
          <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-sm">
            <div>
              <span className="font-medium text-gray-900">{x.nama}</span>
              <span className="ml-2 font-mono font-semibold tabular-nums text-emerald-700">{rupiah(x.harga)}</span>
            </div>
            <form action={hapusVarianSupplier}>
              <input type="hidden" name="id" value={x.id} />
              <input type="hidden" name="produk_id" value={id} />
              <button className="inline-flex min-h-8 items-center rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50">
                Hapus
              </button>
            </form>
          </li>
        ))}
        {(!v || v.length === 0) && (
          <li className="p-4 text-center text-sm text-gray-500">
            Belum ada varian. Produk memakai harga dasar.
          </li>
        )}
      </ul>
    </div>
  );
}
