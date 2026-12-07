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
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-700 font-display text-base font-bold text-white">
            {inisial}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {akun.nama_umkm}
              </h1>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Mitra UMKM
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {akun.nama_pemilik ? `${akun.nama_pemilik} · ` : ""}
              {akun.email}
              {akun.kontak ? ` · WA: ${akun.kontak}` : ""}
            </p>
          </div>
        </div>

        <form action={keluarUmkm}>
          <button
            type="submit"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            Keluar
          </button>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Transaksi PO</p>
          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-white">
            {pesanan.length}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Slot Terkunci (DP Sukses)
          </p>
          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {pesananSukses.length}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total DP Terkunci</p>
          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-white">
            {rupiah(totalDpTerkunci)}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-zinc-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-zinc-100">
        <p className="font-semibold text-emerald-800 dark:text-emerald-300">
          Jaminan Keamanan Dana Patungan Kulakno
        </p>
        <p className="mt-0.5 leading-relaxed text-zinc-700 dark:text-zinc-100">
          Slot patungan tidak dapat dibatalkan sepihak setelah masuk agar kuota bersama tetap
          terjaga. Jika kuota PO tidak terpenuhi hingga batas waktu berakhir, slot otomatis dilepas
          dan{" "}
          <strong className="font-semibold text-emerald-800 dark:text-emerald-300">
            DP dikembalikan 100%
          </strong>
          .
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Pesanan PO Saya
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Klik baris pesanan untuk melihat garis waktu status, batas PO, dan detail COD.
            </p>
          </div>
          <Link
            href="/katalog"
            className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
          >
            + Ikut PO Baru
          </Link>
        </div>

        {pesanan.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Belum ada pesanan patungan
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-300">
              Pilih bahan baku atau kemasan di katalog untuk mulai hemat harga grosir.
            </p>
            <Link
              href="/katalog"
              className="mt-4 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
            >
              Lihat Katalog
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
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
              let badgeClass =
                "bg-red-100/90 text-red-800 border border-red-300 dark:bg-red-950 dark:text-red-200 dark:border-red-800";

              if (kuotaGagal) {
                badgeText = "Kuota Tidak Tercapai · Refund DP";
                badgeClass =
                  "bg-red-100/90 text-red-800 border border-red-300 dark:bg-red-950 dark:text-red-200 dark:border-red-800";
              } else if (kuotaPenuh) {
                badgeText = "Kuota Penuh · Siap Diproses";
                badgeClass =
                  "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700";
              } else if (p.status_dp === "sukses") {
                badgeText = `${STATUS_LABEL[p.status_dp] ?? "DP Sukses"} · Slot Terkunci`;
                badgeClass =
                  "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700";
              } else if (p.status_dp === "menunggu") {
                badgeText = STATUS_LABEL[p.status_dp] ?? "Menunggu DP";
                badgeClass =
                  "bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700";
              }

              return (
                <details
                  key={p.id}
                  className="group px-3.5 py-3 transition-colors hover:bg-zinc-50/80 sm:px-4 dark:hover:bg-zinc-800/60"
                >
                  <summary className="flex cursor-pointer list-none flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 [&::-webkit-details-marker]:hidden">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-zinc-500 sm:text-xs dark:text-zinc-300">
                        <span className="font-mono font-semibold text-zinc-800 dark:text-white">
                          {p.kode_invoice}
                        </span>
                        <span className="text-zinc-400">•</span>
                        <span className="whitespace-nowrap">
                          {fmtTanggal.format(new Date(p.created_at))} WIB
                        </span>
                        <span className="text-zinc-400">•</span>
                        <span className="whitespace-nowrap font-mono font-semibold text-zinc-800 dark:text-zinc-100">
                          {p.jumlah} slot
                        </span>
                        <span className="text-zinc-400">•</span>
                        <span className="whitespace-nowrap font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          DP {rupiah(p.dp_nominal)}
                        </span>
                        <span className="text-zinc-400">•</span>
                        <span className="whitespace-nowrap font-mono text-zinc-700 dark:text-zinc-200">
                          COD {rupiah(p.sisa_cod)}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-2 sm:items-center sm:justify-start">
                        <h3 className="font-display text-sm font-bold leading-snug text-zinc-900 sm:truncate sm:text-base dark:text-white">
                          {p.nama_produk}
                          {p.varian ? (
                            <span className="ml-1.5 text-xs font-normal text-zinc-500 dark:text-zinc-300">
                              ({p.varian})
                            </span>
                          ) : null}
                        </h3>
                        <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-700 group-open:hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                          ▾ Detail
                        </span>
                        <span className="hidden shrink-0 items-center whitespace-nowrap rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-700 group-open:inline-flex dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                          ▴ Tutup
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5 sm:justify-end sm:pt-0">
                      <span
                        className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${badgeClass}`}
                      >
                        {badgeText}
                      </span>

                      {bisaPesanUlang && (
                        <Link
                          href={`/umkm/pesan?produk=${p.produk_id}&jumlah=${p.jumlah}`}
                          className="inline-flex min-h-[30px] items-center whitespace-nowrap rounded-lg border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
                        >
                          Pesan Ulang
                        </Link>
                      )}

                      {p.status_dp === "sukses" && (
                        <Link
                          href={`/umkm/bill/${p.id}`}
                          className="inline-flex min-h-[30px] items-center whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                        >
                          Bill DP
                        </Link>
                      )}

                      {p.status_dp === "menunggu" && !kuotaGagal && (
                        <Link
                          href={`/umkm/bayar/${p.id}`}
                          className="inline-flex min-h-[30px] items-center whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
                        >
                          Bayar DP
                        </Link>
                      )}
                    </div>
                  </summary>

                  <div className="mt-3 space-y-2.5 border-t border-zinc-200 pt-3 text-xs dark:border-zinc-800">
                    <div className="flex flex-col gap-2 text-zinc-700 sm:flex-row sm:items-center sm:justify-between dark:text-zinc-200">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-0.5 font-semibold text-zinc-800 dark:text-zinc-200">
                          Garis Waktu:
                        </span>
                        {ALUR_PESANAN.map((tahap, idx) => {
                          const aktif = tahapAktif >= idx;
                          return (
                            <span
                              key={tahap}
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                aktif
                                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                  : "border border-zinc-200 bg-zinc-100 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
                              }`}
                            >
                              {idx + 1}. {tahap}
                            </span>
                          );
                        })}
                      </div>

                      {prod?.batas_po && (
                        <span className="text-zinc-500 sm:shrink-0 dark:text-zinc-300">
                          Batas PO:{" "}
                          <b className="text-zinc-800 dark:text-white">
                            {fmtTanggal.format(new Date(prod.batas_po))} WIB
                          </b>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-zinc-700 sm:flex-row sm:items-center sm:justify-between sm:gap-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                      <span>
                        Total:{" "}
                        <b className="font-mono text-zinc-900 dark:text-white">{rupiah(p.total)}</b> (
                        {p.dp_persen}% DP)
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-300">
                        {kuotaGagal
                          ? "Kuota tidak tercapai: slot dilepas & DP dikembalikan 100% (tidak ada tagihan COD)."
                          : p.catatan_cod}
                      </span>
                    </div>

                    {kuotaGagal && (
                      <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
                        <p className="font-semibold">PO Gagal Terpenuhi — Refund DP 100%</p>
                        <p className="mt-0.5 leading-relaxed text-red-700 dark:text-red-200/90">
                          Batas waktu PO berakhir sebelum kuota terpenuhi. Slot Anda otomatis
                          dilepas, dana DP dikembalikan 100%, dan tidak ada tagihan COD.
                        </p>
                      </div>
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