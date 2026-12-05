import Link from "next/link";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/po";
import { keluarUmkm } from "./actions";

export const metadata = { title: "Akun UMKM — Kulakno" };
export const dynamic = "force-dynamic";

export default async function AkunUmkm() {
  const { akun } = await requireUmkm("/umkm");
  // K-11: hanya pesanan milik UMKM yang login
  const { data } = await supabaseAdmin().from("pesanan_po").select("id, kode_invoice, nama_produk, jumlah, total, status_dp, created_at").eq("umkm_id", akun.id).order("created_at", { ascending: false }).limit(50);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-white p-4">
        <div className="mr-auto"><p className="font-bold">{akun.nama_umkm}</p><p className="text-sm text-gray-500">ID UMKM: {akun.id} · {akun.email}</p></div>
        <form action={keluarUmkm}><button className="rounded border px-3 py-1 text-sm">Keluar</button></form>
      </div>
      <h1 className="text-xl font-bold">Pesanan PO Saya</h1>
      {(data ?? []).length === 0 ? <p className="rounded-lg border border-dashed p-8 text-center text-gray-500">Belum ada pesanan. <Link href="/katalog" className="text-emerald-700 underline">Lihat katalog</Link></p> : (
        <ul className="space-y-2">
          {data.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-2 rounded-xl border bg-white p-3 text-sm">
              <span className="mr-auto"><b>{p.nama_produk}</b> × {p.jumlah} · {rupiah(p.total)}<br /><span className="text-gray-500">{p.kode_invoice} · {STATUS_LABEL[p.status_dp]}</span></span>
              {p.status_dp === "sukses" && <Link href={`/umkm/bill/${p.id}`} className="rounded border px-3 py-1">Lihat bill DP</Link>}
              {p.status_dp === "menunggu" && <Link href={`/umkm/bayar/${p.id}`} className="rounded bg-emerald-600 px-3 py-1 text-white">Bayar DP</Link>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
