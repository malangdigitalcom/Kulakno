"use client";
import { useState } from "react";
import Link from "next/link";
import { rupiah } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/po";
import Ikon from "@/components/Ikon";

const ALUR_PESANAN = [
  "Menunggu DP",
  "Slot Terkunci",
  "Barang Dipesan",
  "Dikirim",
  "Selesai",
];

function badgeInfo(p) {
  if (p.kuotaGagal) {
    if (p.refund_lunas) {
      return {
        text: "Kuota Gagal · Refund DP Selesai",
        cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    }
    return {
      text: "Kuota Tidak Tercapai · Refund DP",
      cls: "border-red-200 bg-red-50 text-red-700",
    };
  }
  if (p.status_dp === "sukses") {
    if (p.cod_lunas || p.status_kirim === "diterima") {
      return {
        text: "Selesai · Diterima & Lunas COD",
        cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    }
    if (p.status_kirim === "dikirim") {
      return {
        text: "Dikirim · Scan Barcode & Lunasi COD",
        cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    }
    if (p.status_kirim === "dipesan") {
      return {
        text: "Barang Dipesan",
        cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    }
  }
  if (p.kuotaPenuh) {
    return {
      text: "Kuota Penuh · Siap Diproses",
      cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }
  if (p.status_dp === "sukses") {
    return {
      text: `${STATUS_LABEL[p.status_dp] ?? "DP Sukses"} · Slot Terkunci`,
      cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }
  if (p.status_dp === "menunggu") {
    return {
      text: STATUS_LABEL[p.status_dp] ?? "Menunggu DP",
      cls: "border-gray-200 bg-gray-50 text-gray-800",
    };
  }
  return {
    text: STATUS_LABEL[p.status_dp] ?? p.status_dp,
    cls: "border-red-200 bg-red-50 text-red-700",
  };
}

function kelompokStatus(p) {
  if (p.kuotaGagal || p.status_dp === "gagal" || p.status_dp === "batal" || p.status_dp === "refund") {
    return "gagal";
  }
  if (p.status_dp === "menunggu") return "menunggu";
  if (p.status_dp === "sukses") return "sukses";
  return "semua";
}

export default function PesananList({ pesanan }) {
  const [filter, setFilter] = useState("semua");
  const [cari, setCari] = useState("");

  const jumlahMenunggu = pesanan.filter((p) => kelompokStatus(p) === "menunggu").length;
  const jumlahSukses = pesanan.filter((p) => kelompokStatus(p) === "sukses").length;
  const jumlahGagal = pesanan.filter((p) => kelompokStatus(p) === "gagal").length;

  const tabs = [
    { id: "semua", label: "Semua", count: pesanan.length },
    { id: "menunggu", label: "Menunggu DP", count: jumlahMenunggu },
    { id: "sukses", label: "Slot Terkunci", count: jumlahSukses },
    { id: "gagal", label: "Gagal / Refund", count: jumlahGagal },
  ];

  const q = cari.trim().toLowerCase();
  const tampil = pesanan.filter((p) => {
    if (filter !== "semua" && kelompokStatus(p) !== filter) return false;
    if (q) {
      const cocokNama = (p.nama_produk || "").toLowerCase().includes(q);
      const cocokInv = (p.kode_invoice || "").toLowerCase().includes(q);
      if (!cocokNama && !cocokInv) return false;
    }
    return true;
  });

  if (pesanan.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center sm:p-10">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <Ikon nama="paket" className="h-5 w-5" />
        </span>
        <p className="mt-3 text-base font-semibold text-gray-900">Belum ada pesanan patungan</p>
        <p className="mt-1 text-sm text-gray-600">
          Pilih bahan baku atau kemasan di katalog untuk mulai hemat harga grosir.
        </p>
        <Link
          href="/katalog"
          className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          <span>Lihat Katalog</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Tab filter status + pencarian */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
          {tabs.map((t) => {
            const aktif = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  aktif
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums ${
                    aktif ? "bg-white text-emerald-800" : "bg-gray-50 text-gray-700"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Ikon nama="cari" className="h-4 w-4" />
          </span>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari produk atau invoice..."
            aria-label="Cari pesanan berdasarkan produk atau kode invoice"
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-800"
          />
        </div>
      </div>

      {/* Daftar kartu pesanan */}
      {tampil.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          Tidak ada pesanan yang cocok dengan filter atau pencarian.
        </div>
      ) : (
        <div className="space-y-3">
          {tampil.map((p) => {
            const badge = badgeInfo(p);
            const bisaKonfirmasiCod =
              p.status_dp === "sukses" &&
              p.status_kirim === "dikirim" &&
              !p.cod_lunas &&
              !p.kuotaGagal;

            return (
              <article key={p.id} className="space-y-3 rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
                {/* Baris atas: nama produk, invoice, tanggal, dan status */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                      <span className="font-mono font-semibold text-gray-800">{p.kode_invoice}</span>
                      <span aria-hidden="true">·</span>
                      <span>{p.createdAtStr} WIB</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold leading-snug text-gray-900">
                      {p.nama_produk}
                      {p.varian ? (
                        <span className="ml-1.5 font-sans text-xs font-normal text-gray-500">
                          ({p.varian})
                        </span>
                      ) : null}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-medium ${badge.cls}`}
                  >
                    {badge.text}
                  </span>
                </div>

                {/* Ringkasan nominal */}
                <dl className="grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2.5 text-xs sm:p-3">
                  <div>
                    <dt className="text-gray-500">Jumlah</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">
                      {p.jumlah} slot
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">DP ({p.dp_persen}%)</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-emerald-700">
                      {rupiah(p.dp_nominal)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Sisa COD</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-gray-900">
                      {p.kuotaGagal ? "Rp 0 (Batal)" : p.cod_lunas ? "Lunas" : rupiah(p.sisa_cod)}
                    </dd>
                  </div>
                </dl>

                {/* Tombol aksi cepat */}
                <div className="flex flex-wrap items-center gap-2">
                  {p.kuotaGagal && (
                    <Link
                      href={`/umkm/refund/${p.id}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-white"
                    >
                      <Ikon nama="printer" className="h-3.5 w-3.5" />
                      <span>Dokumen Refund</span>
                    </Link>
                  )}

                  {bisaKonfirmasiCod && (
                    <Link
                      href={`/umkm/konfirmasi/${p.id}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      <Ikon nama="centang" className="h-3.5 w-3.5" />
                      <span>Terima &amp; Lunasi COD</span>
                    </Link>
                  )}

                  {p.status_dp === "menunggu" && !p.kuotaGagal && (
                    <Link
                      href={`/umkm/bayar/${p.id}`}
                      className="inline-flex min-h-9 items-center justify-center rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      Bayar DP
                    </Link>
                  )}

                  {p.status_dp === "sukses" && (
                    <Link
                      href={`/umkm/bill/${p.id}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50"
                    >
                      <Ikon nama="printer" className="h-3.5 w-3.5" />
                      <span>Bill DP</span>
                    </Link>
                  )}

                  {p.bisaPesanUlang && (
                    <Link
                      href={`/umkm/pesan?produk=${p.produk_id}&jumlah=${p.jumlah}`}
                      className="inline-flex min-h-9 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-white"
                    >
                      Pesan Ulang
                    </Link>
                  )}
                </div>

                {/* Detail garis waktu & COD (collapsible) */}
                <details className="group border-t border-gray-200 pt-2.5 text-xs">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-gray-700 hover:text-gray-900 [&::-webkit-details-marker]:hidden">
                    <span>Lihat alur pesanan &amp; rincian COD</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <span className="group-open:hidden">Detail</span>
                      <span className="hidden group-open:inline">Tutup</span>
                      <Ikon nama="bawah" className="h-3.5 w-3.5 group-open:hidden" />
                      <Ikon nama="atas" className="hidden h-3.5 w-3.5 group-open:inline" />
                    </span>
                  </summary>

                  <div className="mt-3 space-y-2.5">
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-5">
                      {ALUR_PESANAN.map((tahap, idx) => {
                        const aktif = p.tahapAktif >= idx;
                        return (
                          <div
                            key={tahap}
                            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${
                              aktif
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-gray-200 bg-gray-50 text-gray-500"
                            }`}
                          >
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current font-mono text-[10px]">
                              {aktif ? <Ikon nama="centang" className="h-2.5 w-2.5" /> : idx + 1}
                            </span>
                            <span className="truncate">{tahap}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-gray-700 sm:flex-row sm:items-center sm:justify-between">
                      <span>
                        Total:{" "}
                        <strong className="font-mono text-gray-900">{rupiah(p.total)}</strong>{" "}
                        ({p.dp_persen}% DP)
                      </span>
                      {p.batasPoStr && (
                        <span className="text-gray-600">
                          Batas PO: <strong className="text-gray-900">{p.batasPoStr} WIB</strong>
                        </span>
                      )}
                    </div>

                    <p className="leading-relaxed text-gray-600">
                      {p.kuotaGagal
                        ? "Kuota tidak tercapai: slot dilepas otomatis & DP dikembalikan 100% (tidak ada tagihan COD)."
                        : p.cod_lunas
                          ? "Selesai: pesanan telah diterima dan pelunasan COD telah dikonfirmasi lunas."
                          : p.catatan_cod}
                    </p>

                    {p.kuotaGagal && (
                      <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-red-700">
                        <p className="font-semibold">
                          {p.refund_lunas ? "Refund DP 100% Sudah Selesai" : "PO Gagal Terpenuhi — Refund DP 100%"}
                        </p>
                        <p className="mt-0.5 leading-relaxed">
                          {p.refund_lunas
                            ? `Dana DP telah dikembalikan${p.refund_catatan ? ` (${p.refund_catatan})` : ""}. Tidak ada tagihan COD.`
                            : "Batas waktu PO berakhir sebelum kuota terpenuhi. Slot Anda otomatis dilepas, dana DP dikembalikan 100%, dan tidak ada tagihan COD."}
                        </p>
                      </div>
                    )}
                  </div>
                </details>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
