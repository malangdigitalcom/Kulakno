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

const ALUR_PESANAN = [
  "Menunggu DP",
  "Slot Terkunci",
  "Barang Dipesan",
  "Dikirim",
  "Diterima",
];

function getTahapAktif(p, { kuotaGagal, kuotaPenuh }) {
  if (kuotaGagal || p.status_dp === "gagal" || p.status_dp === "refund") return -1;
  if (p.status_dp !== "sukses") return 0;
  if (kuotaPenuh) return 2;
  return 1;
}

export default async function AkunUmkm() {
  const { akun } = await requireUmkm("/umkm");
  const admin = supabaseAdmin();

  const { data } = await admin
    .from("pesanan_po")
    .select(
      "id, kode_invoice, produk_id, nama_produk, varian, jumlah, total, dp_persen, dp_nominal, sisa_cod, status_dp, catatan_cod, created_at"
    )
    .eq("umkm_id", akun.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const pesanan = data ?? [];
  const produkIds = [...new Set(pesanan.map((p) => p.produk_id).filter(Boolean))];
  const produkMap = {};

  if (produkIds.length > 0) {
    const { data: listProduk } = await admin
      .from("produk")
      .select("id, batas_po, sisa_slot, slot_total")
      .in("id", produkIds);

    for (const item of listProduk ?? []) {
      produkMap[item.id] = item;
    }
  }

  const pesananSukses = pesanan.filter((p) => p.status_dp === "sukses");
  const totalDpTerkunci = pesananSukses.reduce((acc, p) => acc + (p.dp_nominal || 0), 0);
  const inisial = (akun.nama_umkm || "U").slice(0, 2).toUpperCase();
  const sekarang = new Date();

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-800 font-display text-base font-bold text-white">
            {inisial}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-lg font-bold text-zinc-100">{akun.nama_umkm}</h1>
              <span className="rounded-full border border-emerald-800/70 bg-emerald-950 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                Mitra UMKM
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">
              {akun.nama_pemilik ? `${akun.nama_pemilik} · ` : ""}
              {akun.email}
              {akun.kontak ? ` · WA: ${akun.kontak}` : ""}
            </p>
          </div>
        </div>

        <form action={keluarUmkm}>
          <button
            type="submit"
            className="rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            Keluar
          </button>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
          <p className="text-xs font-medium text-zinc-400">Total Transaksi PO</p>
          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-zinc-100">
            {pesanan.length}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
          <p className="text-xs font-medium text-zinc-400">Slot Terkunci (DP Sukses)</p>
          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-emerald-400">
            {pesananSukses.length}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
          <p className="text-xs font-medium text-zinc-400">Total DP Terkunci</p>
          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-zinc-100">
            {rupiah(totalDpTerkunci)}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-3 text-xs text-zinc-300">
        <p className="font-semibold text-emerald-300">
          Jaminan Keamanan Dana Patungan Kulakno
        </p>
        <p className="mt-0.5 leading-relaxed text-zinc-300">
          Slot patungan tidak dapat dibatalkan sepihak setelah masuk agar kuota bersama tetap terjaga. Jika kuota PO tidak terpenuhi hingga batas waktu berakhir, slot otomatis dilepas dan{" "}
          <strong className="font-semibold text-emerald-200">DP dikembalikan 100%</strong>.
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-100">Pesanan PO Saya</h2>
            <p className="text-xs text-zinc-400">
              Klik baris pesanan untuk melihat garis waktu status, batas PO, dan detail COD.
            </p>
          </div>
          <Link
            href="/katalog"
            className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            + Ikut PO Baru
          </Link>
        </div>

        {pesanan.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/50 p-10 text-center">
            <p className="text-sm font-medium text-zinc-100">Belum ada pesanan patungan</p>
            <p className="mt-1 text-xs text-zinc-400">
              Pilih bahan baku atau kemasan di katalog untuk mulai hemat harga grosir.
            </p>
            <Link
              href="/katalog"
              className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Lihat Katalog
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70">
            {pesanan.map((p) => {
              const prod = p.produk_id ? produkMap[p.produk_id] : null;
              const kuotaGagal = Boolean(
                prod?.batas_po &&
                  new Date(prod.batas_po) <= sekarang &&
                  prod.sisa_slot > 0 &&
                  p.status_dp === "sukses"
              );
              const kuotaPenuh = Boolean(prod && prod.sisa_slot <= 0 && p.status_dp === "sukses");
              const bisaPesanUlang = Boolean(
                prod && prod.sisa_slot > 0 && (!prod.batas_po || new Date(prod.batas_po) > sekarang)
              );
              const tahapAktif = getTahapAktif(p, { kuotaGagal, kuotaPenuh });

              let badgeText = STATUS_LABEL[p.status_dp] ?? p.status_dp;
              let badgeClass = "bg-red-950/80 text-red-200 border border-red-800/60";

              if (kuotaGagal) {
                badgeText = "Kuota Tidak Tercapai · Refund DP";
                badgeClass = "bg-red-950/80 text-red-200 border border-red-800/60";
              } else if (kuotaPenuh) {
                badgeText = "Kuota Penuh · Siap Diproses";
                badgeClass = "bg-emerald-950/80 text-emerald-300 border border-emerald-800/60";
              } else if (p.status_dp === "sukses") {
                badgeText = `${STATUS_LABEL[p.status_dp] ?? "DP Sukses"} · Slot Terkunci`;
                badgeClass = "bg-emerald-950/80 text-emerald-300 border border-emerald-800/60";
              } else if (p.status_dp === "menunggu") {
                badgeText = STATUS_LABEL[p.status_dp] ?? "Menunggu DP";
                badgeClass = "bg-amber-950/80 text-amber-200 border border-amber-800/60";
              }

              return (
                <details key={p.id} className="group px-4 py-3 transition-colors hover:bg-white/[0.03]">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400">
                        <span className="font-mono font-medium text-zinc-200">{p.kode_invoice}</span>
                        <span>•</span>
                        <span>{fmtTanggal.format(new Date(p.created_at))} WIB</span>
                        <span>•</span>
                        <span className="font-mono font-semibold text-zinc-200">{p.jumlah} slot</span>
                        <span>•</span>
                        <span className="font-mono text-emerald-400">DP {rupiah(p.dp_nominal)}</span>
                        <span>•</span>
                        <span className="font-mono text-zinc-300">COD {rupiah(p.sisa_cod)}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-display text-sm font-bold text-zinc-100 sm:text-base">
                          {p.nama_produk}
                          {p.varian ? (
                            <span className="ml-1.5 text-xs font-normal text-zinc-400">({p.varian})</span>
                          ) : null}
                        </h3>
                        <span className="text-[11px] text-zinc-400 group-open:hidden">▾ Detail</span>
                        <span className="hidden text-[11px] text-zinc-400 group-open:inline">▴ Tutup</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass}`}>
                        {badgeText}
                      </span>

                      {bisaPesanUlang && (
                        <Link
                          href={`/umkm/pesan?produk=${p.produk_id}&jumlah=${p.jumlah}`}
                          className="rounded-lg border border-emerald-700/80 bg-emerald-950/50 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50"
                        >
                          Pesan Ulang
                        </Link>
                      )}

                      {p.status_dp === "sukses" && (
                        <Link
                          href={`/umkm/bill/${p.id}`}
                          className="rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                        >
                          Bill DP
                        </Link>
                      )}

                      {p.status_dp === "menunggu" && !kuotaGagal && (
                        <Link
                          href={`/umkm/bayar/${p.id}`}
                          className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                          Bayar DP
                        </Link>
                      )}
                    </div>
                  </summary>

                  <div className="mt-3 space-y-2.5 border-t border-zinc-800 pt-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-zinc-300">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-zinc-300">Garis Waktu:</span>
                        {ALUR_PESANAN.map((tahap, idx) => {
                          const aktif = tahapAktif >= idx;
                          return (
                            <span
                              key={tahap}
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                aktif
                                  ? "border border-emerald-800/70 bg-emerald-950 text-emerald-300"
                                  : "border border-zinc-800 bg-zinc-800/80 text-zinc-400"
                              }`}
                            >
                              {idx + 1}. {tahap}
                            </span>
                          );
                        })}
                      </div>

                      {prod?.batas_po && (
                        <span className="text-zinc-400">
                          Batas PO: <b className="text-zinc-200">{fmtTanggal.format(new Date(prod.batas_po))} WIB</b>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-zinc-300">
                      <span>
                        Total: <b className="font-mono text-zinc-100">{rupiah(p.total)}</b> ({p.dp_persen}% DP)
                      </span>
                      <span className="text-zinc-400">
                        {kuotaGagal
                          ? "Kuota tidak tercapai: slot dilepas & DP dikembalikan 100% (tidak ada tagihan COD)."
                          : p.catatan_cod}
                      </span>
                    </div>

                    {kuotaGagal && (
                      <p className="rounded-lg border border-red-900/70 bg-red-950/60 px-3 py-2 text-red-200">
                        Batas waktu PO berakhir sebelum kuota terpenuhi. Slot Anda dilepas dan dana DP dikembalikan 100%.
                      </p>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}