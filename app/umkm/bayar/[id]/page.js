import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah, UUID_RE } from "@/lib/format";
import { METODE, STATUS_LABEL, nomorVA } from "@/lib/po";
import { prosesSimulasi } from "../actions";
import Ikon from "@/components/Ikon";
import UmkmNav from "../../UmkmNav";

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
    <div className="mx-auto max-w-lg space-y-5">
      <UmkmNav />

      <div>
        <Link href="/umkm" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Dashboard UMKM</span>
        </Link>
        <p className="mt-2 rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-center text-xs font-semibold text-gray-800">
          SIMULASI PEMBAYARAN — tidak ada uang sungguhan
        </p>
        <h1 className="mt-3 text-xl font-bold text-gray-900 sm:text-2xl">
          Pembayaran DP · <span className="font-mono">{p.kode_invoice}</span>
        </h1>
      </div>

      {sp.info === "slot" && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Pembayaran dibatalkan sistem: sisa slot tidak mencukupi jumlah pesanan. Silakan pesan ulang dengan jumlah lebih kecil.
        </p>
      )}

      <dl className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <div className="flex flex-col gap-0.5 py-2 first:pt-0 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-gray-500">Pesanan</dt>
          <dd className="font-medium text-gray-900 sm:text-right">{p.nama_produk}{p.varian && ` (${p.varian})`} × {p.jumlah}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-gray-500">Total harga item</dt>
          <dd className="font-mono tabular-nums text-gray-900">{rupiah(p.total)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2 font-bold text-emerald-700">
          <dt>DP yang dibayar ({p.dp_persen}%)</dt>
          <dd className="font-mono tabular-nums">{rupiah(p.dp_nominal)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-gray-500">Sisa pelunasan (COD di luar app)</dt>
          <dd className="font-mono tabular-nums text-gray-900">{rupiah(p.sisa_cod)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2 last:pb-0">
          <dt className="text-gray-500">Status</dt>
          <dd className="font-semibold text-gray-900">{STATUS_LABEL[p.status_dp]}</dd>
        </div>
      </dl>

      {menunggu ? (
        <form action={prosesSimulasi} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          <input type="hidden" name="id" value={p.id} />
          <fieldset className="space-y-2 text-sm">
            <legend className="mb-1 font-semibold text-gray-900">Metode bayar (simulasi)</legend>
            {METODE.map((m, i) => (
              <label key={m.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 transition-colors hover:bg-white">
                <input type="radio" name="metode" value={m.id} defaultChecked={i === 0} className="mt-1 shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{m.label}</p>
                  <p className="mt-0.5 font-mono text-xs text-gray-500">No. {nomorVA(m.id, p.kode_invoice)}</p>
                </div>
              </label>
            ))}
          </fieldset>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button name="aksi" value="sukses" className="min-h-10 flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700">
              Simulasikan: Pembayaran Sukses
            </button>
            <div className="flex gap-2">
              <button name="aksi" value="gagal" className="min-h-10 flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 sm:flex-none">
                Simulasikan: Gagal
              </button>
              <button name="aksi" value="batal" className="min-h-10 flex-1 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-gray-50 sm:flex-none">
                Batalkan
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Link href="/katalog" className="inline-flex min-h-10 items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700">
            Kembali ke katalog
          </Link>
          <Link href="/umkm" className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50">
            Dashboard UMKM
          </Link>
        </div>
      )}
    </div>
  );
}
