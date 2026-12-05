import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah, UUID_RE } from "@/lib/format";
import { METODE, STATUS_LABEL, nomorVA } from "@/lib/po";
import { prosesSimulasi } from "../actions";

export const metadata = { title: "Simulasi Pembayaran DP — Kulakno" };
export const dynamic = "force-dynamic";

export default async function Bayar({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const { akun } = await requireUmkm(`/umkm/bayar/${id}`);
  if (!UUID_RE.test(id)) notFound();
  const { data: p } = await supabaseAdmin().from("pesanan_po").select("*").eq("id", id).eq("umkm_id", akun.id).maybeSingle();
  if (!p) notFound();
  if (p.status_dp === "sukses") redirect(`/umkm/bill/${id}`);
  const menunggu = p.status_dp === "menunggu";
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <p className="rounded bg-amber-100 p-2 text-center text-sm font-semibold text-amber-900">SIMULASI PEMBAYARAN — tidak ada uang sungguhan</p>
      <h1 className="text-xl font-bold">Pembayaran DP · {p.kode_invoice}</h1>
      {sp.info === "slot" && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">Pembayaran dibatalkan sistem: sisa slot tidak mencukupi jumlah pesanan. Silakan pesan ulang dengan jumlah lebih kecil.</p>}
      <dl className="space-y-1 rounded-xl border bg-white p-4 text-sm">
        <div className="flex justify-between"><dt>Pesanan</dt><dd>{p.nama_produk}{p.varian && ` (${p.varian})`} × {p.jumlah}</dd></div>
        <div className="flex justify-between"><dt>Total harga item</dt><dd>{rupiah(p.total)}</dd></div>
        <div className="flex justify-between font-bold text-emerald-700"><dt>DP yang dibayar ({p.dp_persen}%)</dt><dd>{rupiah(p.dp_nominal)}</dd></div>
        <div className="flex justify-between"><dt>Sisa pelunasan — COD di luar aplikasi</dt><dd>{rupiah(p.sisa_cod)}</dd></div>
        <div className="flex justify-between border-t pt-1"><dt>Status</dt><dd className="font-semibold">{STATUS_LABEL[p.status_dp]}</dd></div>
      </dl>
      {menunggu ? (
        <form action={prosesSimulasi} className="space-y-3 rounded-xl border bg-white p-4">
          <input type="hidden" name="id" value={p.id} />
          <fieldset className="space-y-1 text-sm"><legend className="font-semibold">Metode bayar (simulasi)</legend>
            {METODE.map((m, i) => (
              <label key={m.id} className="flex items-center gap-2"><input type="radio" name="metode" value={m.id} defaultChecked={i === 0} /> {m.label} <span className="text-gray-500">· No: {nomorVA(m.id, p.kode_invoice)}</span></label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button name="aksi" value="sukses" className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Simulasikan: Pembayaran Sukses</button>
            <button name="aksi" value="gagal" className="rounded-lg border px-4 py-2">Simulasikan: Gagal</button>
            <button name="aksi" value="batal" className="rounded-lg border border-red-300 px-4 py-2 text-red-700">Batalkan</button>
          </div>
        </form>
      ) : <Link href="/katalog" className="inline-block rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Kembali ke katalog</Link>}
    </div>
  );
}
