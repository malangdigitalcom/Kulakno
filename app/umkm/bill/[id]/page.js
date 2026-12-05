import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah, UUID_RE } from "@/lib/format";
import { METODE } from "@/lib/po";
import PrintButton from "../PrintButton";

export const metadata = { title: "Bill DP — Kulakno" };
export const dynamic = "force-dynamic";

// US-53: surat/bill DP — hanya milik UMKM yang login (K-11); semua teks di-escape React (K-06)
export default async function Bill({ params }) {
  const { id } = await params;
  const { akun } = await requireUmkm(`/umkm/bill/${id}`);
  if (!UUID_RE.test(id)) notFound();
  const { data: p } = await supabaseAdmin().from("pesanan_po").select("*").eq("id", id).eq("umkm_id", akun.id).maybeSingle();
  if (!p) notFound();
  if (p.status_dp !== "sukses") redirect(`/umkm/bayar/${id}`);
  const baris = [
    ["No. Invoice (simulasi)", p.kode_invoice], ["Tanggal/waktu bayar", new Date(p.dibayar_at ?? p.created_at).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })],
    ["ID UMKM", p.umkm_id], ["Nama UMKM", p.nama_umkm], ["Pesan apa", `${p.nama_produk}${p.varian ? ` (${p.varian})` : ""}`], ["Jumlah (slot)", p.jumlah],
    ["Supplier siapa", p.supplier || "-"], ["Harga / slot", rupiah(p.harga_satuan)], ["Total harga", rupiah(p.total)],
    [`DP terbayar (${p.dp_persen}%)`, rupiah(p.dp_nominal)], ["Sisa tagihan (COD)", rupiah(p.sisa_cod)], ["Metode bayar", METODE.find((m) => m.id === p.metode)?.label ?? "-"],
  ];
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <article className="space-y-3 rounded-xl border bg-white p-6">
        <header className="flex items-start justify-between border-b pb-3"><div><h1 className="text-xl font-bold text-emerald-700">Kulakno</h1><p className="text-sm text-gray-500">Surat / Bill DP Pre-Order</p></div><span className="rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">DP SUKSES (SIMULASI)</span></header>
        <dl className="space-y-1 text-sm">{baris.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-gray-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
        <p className="rounded bg-amber-50 p-3 text-sm text-amber-900"><b>Keterangan:</b> {p.catatan_cod} Sisa {rupiah(p.sisa_cod)} dibayar langsung kepada koordinator Kulakno saat COD — <u>tidak diproses di dalam aplikasi</u>. Slot Anda sudah terkunci.</p>
      </article>
      <div className="flex gap-2"><PrintButton /><Link href="/umkm" className="rounded-lg border px-4 py-2 print:hidden">Pesanan saya</Link></div>
    </div>
  );
}
