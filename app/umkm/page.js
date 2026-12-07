import Link from "next/link";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/po";
import { keluarUmkm } from "./actions";

export const metadata = { title: "Akun UMKM — Kulakno" };
export const dynamic = "force-dynamic";

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export default async function AkunUmkm() {
  const { akun } = await requireUmkm("/umkm");
  const admin = supabaseAdmin();

  const { data } = await admin
    .from("pesanan_po")
    .select("id, kode_invoice, produk_id, nama_produk, supplier, varian, jumlah, total, dp_persen, dp_nominal, sisa_cod, status_dp, catatan_cod, created_at")
    .eq("umkm_id", akun.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const pesanan = data ?? [];
  const produkIds = [...new Set(pesanan.map((p) => p.produk_id).filter(Boolean))];
  const produkMap = {};

  if (produkIds.length > 0) {
    const { data: listProduk } = await admin.from("produk").select("id, batas_po, sisa_slot, slot_total").in("id", produkIds);
    for (const item of listProduk ?? []) produkMap[item.id] = item;
  }

  const pesananSukses = pesanan.filter((p) => p.status_dp === "sukses");
  const totalDpTerkunci = pesananSukses.reduce((acc, p) => acc + (p.dp_nominal || 0), 0);
  const inisial = (akun.nama_umkm || "U").slice(0, 2).toUpperCase();
  const sekarang = new Date();

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-800 font-display text-lg font-bold text-white">
            {inisial}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-lg font-bold text-gray-900">{akun.nama_umkm}</h1>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">Mitra UMKM</span>
            </div>
            <p className="mt-0.5 text-xs text-gray-500">
              {akun.nama_pemilik ? `${akun.nama_pemilik} · ` : ""}{akun.email}{akun.kontak ? ` · WA: ${akun.kontak}` : ""}
            </p>
          </div>
        </div>
        <form action={keluarUmkm}>
          <button type="submit" className="rounded-lg border border-gray-200 px-3.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Keluar
          </button>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-500">Total Transaksi PO</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-gray-900">{pesanan.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-500">Slot Terkunci (DP Sukses)</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">{pesananSukses.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-500">Total DP Terkunci</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-gray-900">{rupiah(totalDpTerkunci)}</p>
        </div>
      </section>

      <section className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-gray-700 dark:border-emerald-900 dark:bg-emerald-950/30">
        <p className="font-semibold text-emerald-800">Jaminan Keamanan Dana Patungan Kulakno</p>
        <p className="mt-1 leading-relaxed text-gray-600">
          Dana DP hanya digunakan untuk mengunci kuota grosir Anda. Sisa tagihan dibayarkan saat serah-terima (COD). Jika kuota PO tidak terpenuhi hingga batas waktu berakhir, slot otomatis dilepas dan <strong>DP dikembalikan 100%</strong>.
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-gray-900">Pesanan PO Saya</h2>
          <Link href="/katalog" className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
            + Ikut PO Baru
          </Link>
        </div>

        {pesanan.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-gray-900">Belum ada pesanan patungan</p>
            <p className="mt-1 text-xs text-gray-500">Pilih bahan baku atau kemasan di katalog untuk mulai hemat harga grosir.</p>
            <Link href="/katalog" className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
              Lihat Katalog
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {pesanan.map((p) => {
              const prod = p.produk_id ? produkMap[p.produk_id] : null;
              const kuotaGagal = prod?.batas_po && new Date(prod.batas_po) <= sekarang && prod.sisa_slot > 0 && p.status_dp === "sukses";
              const kuotaPenuh = prod && prod.sisa_slot <= 0 && p.status_dp === "sukses";

              return (
                <li key={p.id} className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-emerald-800">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                        <span className="font-mono">{p.kode_invoice}</span>
                        <span>•</span>
                        <span>{fmtTanggal.format(new Date(p.created_at))} WIB</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-gray-900">
                        {p.nama_produk}
                        {p.varian ? <span className="ml-1.5 text-xs font-normal text-gray-500">({p.varian})</span> : null}
                      </h3>
                      {p.supplier && <p className="text-xs text-gray-500">Supplier: {p.supplier}</p>}
                    </div>

                    <div>
                      {kuotaGagal ? (
                        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">Kuota Tidak Tercapai · Refund DP</span>
                      ) : kuotaPenuh ? (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">Kuota Penuh · Siap Diproses</span>
                      ) : p.status_dp === "sukses" ? (
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">{STATUS_LABEL[p.status_dp] ?? "DP Sukses"} · Slot Terkunci</span>
                      ) : p.status_dp === "menunggu" ? (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">{STATUS_LABEL[p.status_dp] ?? "Menunggu DP"}</span>
                      ) : (
                        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">{STATUS_LABEL[p.status_dp] ?? p.status_dp}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-50 p-3 text-xs sm:grid-cols-4">
                    <div><p className="text-gray-500">Jumlah</p><p className="font-mono font-semibold text-gray-900">{p.jumlah} slot</p></div>
                    <div><p className="text-gray-500">Total Harga</p><p className="font-mono font-semibold text-gray-900">{rupiah(p.total)}</p></div>
                    <div><p className="text-gray-500">DP ({p.dp_persen}%)</p><p className="font-mono font-semibold text-emerald-700">{rupiah(p.dp_nominal)}</p></div>
                    <div><p className="text-gray-500">Sisa Pelunasan COD</p><p className="font-mono font-semibold text-gray-900">{rupiah(p.sisa_cod)}</p></div>
                  </div>

                  {kuotaGagal && (
                    <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                      Batas waktu PO berakhir sebelum kuota terpenuhi. Slot Anda dilepas dan dana DP dikembalikan 100%.
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-3 text-xs">
                    <span className="text-gray-500">{p.catatan_cod}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {p.produk_id && (
                        <Link href={`/umkm/pesan?produk=${p.produk_id}&jumlah=${p.jumlah}`} className="rounded-lg border border-emerald-700 px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-50">
                          Pesan Ulang
                        </Link>
                      )}
                      {p.status_dp === "sukses" && (
                        <Link href={`/umkm/bill/${p.id}`} className="rounded-lg border border-gray-200 px-3.5 py-1.5 font-medium text-gray-700 hover:bg-gray-50">
                          Lihat bill DP
                        </Link>
                      )}
                     {p.status_dp === "menunggu" && !kuotaGagal && (
                        <Link href={`/umkm/bayar/${p.id}`} className="rounded-lg bg-emerald-600 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-700">
                          Bayar DP
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}