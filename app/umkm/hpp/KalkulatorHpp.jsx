"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { rupiah } from "@/lib/format";
import {
  cariRekomendasiKatalog,
  hitungHpp,
  infoSatuanProduk,
  konversiHargaKeSatuan,
  SATUAN_HPP,
} from "@/lib/hpp";
import Ikon from "@/components/Ikon";

const STORAGE_DAFTAR = "kulakno:hpp-resep-daftar";
const buatBaris = () => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  nama: "",
  takaran: "",
  satuan: "kg",
  hargaSatuan: "",
  produkId: "",
});

const RESEP_AWAL = {
  nama: "",
  porsi: "10",
  hargaJual: "",
  bahan: [buatBaris()],
};

const INPUT_CLS =
  "mt-1 h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 text-sm text-gray-900 focus:border-emerald-800";

export default function KalkulatorHpp({ produkList = [] }) {
  const [resep, setResep] = useState(RESEP_AWAL);
  const [tersimpan, setTersimpan] = useState([]);
  const [infoSimpan, setInfoSimpan] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DAFTAR);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setTersimpan(parsed);
      }
    } catch {
      /* abaikan bila penyimpanan diblokir */
    }
  }, []);

  function simpanDaftar(baru) {
    setTersimpan(baru);
    try {
      localStorage.setItem(STORAGE_DAFTAR, JSON.stringify(baru));
    } catch {
      /* abaikan bila penyimpanan penuh/diblokir */
    }
  }

  function simpanResepLokal() {
    const namaResep = resep.nama.trim() || "Resep Tanpa Nama";
    const entri = {
      id: `${Date.now()}`,
      ...resep,
      nama: namaResep,
      disimpanPada: new Date().toLocaleDateString("id-ID"),
    };
    const baru = [entri, ...tersimpan.filter((r) => r.nama !== namaResep)].slice(0, 15);
    simpanDaftar(baru);
    setInfoSimpan(`"${namaResep}" tersimpan lokal.`);
    setTimeout(() => setInfoSimpan(""), 2500);
  }

  function muatResep(r) {
    setResep({
      nama: r.nama || "",
      porsi: r.porsi || "10",
      hargaJual: r.hargaJual || "",
      bahan: Array.isArray(r.bahan) && r.bahan.length > 0 ? r.bahan : [buatBaris()],
    });
    setInfoSimpan("");
  }

  function hapusResepLokal(id) {
    simpanDaftar(tersimpan.filter((r) => r.id !== id));
  }

  function ubahBahan(id, patch) {
    setResep((prev) => ({
      ...prev,
      bahan: prev.bahan.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }

  function tambahBaris() {
    setResep((prev) => ({ ...prev, bahan: [...prev.bahan, buatBaris()] }));
  }

  function hapusBaris(id) {
    setResep((prev) => {
      const sisa = prev.bahan.filter((b) => b.id !== id);
      return { ...prev, bahan: sisa.length > 0 ? sisa : [buatBaris()] };
    });
  }

  function pilihProdukKatalog(baris, produkId) {
    const prod = produkList.find((p) => p.id === produkId);
    if (!prod) return ubahBahan(baris.id, { produkId: "" });
    const info = infoSatuanProduk(prod);
    const hargaCocok = info ? konversiHargaKeSatuan(info.hargaPerUnit, info.satuan, baris.satuan) : null;
    ubahBahan(baris.id, {
      produkId,
      nama: baris.nama || prod.nama,
      ...(hargaCocok != null && !baris.hargaSatuan
        ? { hargaSatuan: String(Math.round(hargaCocok)) }
        : {}),
    });
  }

  const hasilSendiri = hitungHpp({
    porsi: resep.porsi,
    hargaJual: resep.hargaJual,
    bahan: resep.bahan,
  });

  const bahanDenganRekomendasi = resep.bahan.map((b) => {
    const terpilih = b.produkId ? produkList.find((p) => p.id === b.produkId) : null;
    const hasilCari = cariRekomendasiKatalog(b.nama, b.satuan, produkList, 3);
    let utama = null;
    if (terpilih) {
      const info = infoSatuanProduk(terpilih);
      const hargaSatuanCocok = info
        ? konversiHargaKeSatuan(info.hargaPerUnit, info.satuan, b.satuan)
        : null;
      utama = {
        produk: terpilih,
        info,
        hargaSatuanCocok: hargaSatuanCocok != null ? Math.round(hargaSatuanCocok) : null,
      };
    } else if (hasilCari.length > 0) {
      utama = hasilCari[0];
    }
    return { baris: b, terpilih, hasilCari, utama };
  });

  let adaPerbandinganPatungan = false;
  const bahanPatungan = bahanDenganRekomendasi.map(({ baris, utama }) => {
    const hargaKetik = Number(String(baris.hargaSatuan || "").replace(",", "."));
    if (utama?.hargaSatuanCocok != null && utama.hargaSatuanCocok > 0) {
      adaPerbandinganPatungan = true;
      const pakai =
        Number.isFinite(hargaKetik) && hargaKetik > 0
          ? Math.min(hargaKetik, utama.hargaSatuanCocok)
          : utama.hargaSatuanCocok;
      return { ...baris, hargaSatuan: pakai };
    }
    return baris;
  });

  const hasilPatungan = adaPerbandinganPatungan
    ? hitungHpp({ porsi: resep.porsi, hargaJual: resep.hargaJual, bahan: bahanPatungan })
    : null;

  const hematPerPorsi =
    hasilSendiri.valid && hasilPatungan?.valid
      ? Math.max(0, hasilSendiri.hppPerPorsi - hasilPatungan.hppPerPorsi)
      : 0;

  const rekomendasiUnik = [];
  const sudahId = new Set();
  for (const item of bahanDenganRekomendasi) {
    const kandidat = item.terpilih ? [item.utama, ...item.hasilCari] : item.hasilCari;
    for (const k of kandidat) {
      if (k?.produk && !sudahId.has(k.produk.id)) {
        sudahId.add(k.produk.id);
        rekomendasiUnik.push(k);
      }
    }
  }

  return (
    <div className="space-y-3">
      {/* Bar ringkasan cepat di mobile agar tidak perlu scroll jauh ke bawah */}
      <div className="sticky top-16 z-10 grid grid-cols-3 gap-2 rounded-xl border border-gray-200 bg-white p-2.5 lg:hidden">
        <div className="min-w-0">
          <p className="text-[11px] text-gray-500">HPP / porsi</p>
          <p className="truncate font-mono text-sm font-bold tabular-nums text-gray-900">
            {hasilSendiri.valid ? rupiah(Math.round(hasilSendiri.hppPerPorsi)) : "—"}
          </p>
        </div>
        <div className="min-w-0 border-l border-gray-200 pl-2">
          <p className="text-[11px] text-gray-500">Laba / porsi</p>
          <p
            className={`truncate font-mono text-sm font-bold tabular-nums ${
              hasilSendiri.labaPerPorsi != null && hasilSendiri.labaPerPorsi < 0
                ? "text-red-700"
                : "text-emerald-700"
            }`}
          >
            {hasilSendiri.valid && hasilSendiri.labaPerPorsi != null
              ? rupiah(Math.round(hasilSendiri.labaPerPorsi))
              : "—"}
          </p>
        </div>
        <div className="min-w-0 border-l border-gray-200 pl-2">
          <p className="text-[11px] text-gray-500">
            {hematPerPorsi > 0 ? "Hemat patungan" : "Margin"}
          </p>
          <p className="truncate font-mono text-sm font-bold tabular-nums text-emerald-700">
            {hematPerPorsi > 0
              ? rupiah(Math.round(hematPerPorsi))
              : hasilSendiri.valid && hasilSendiri.marginPersen != null
                ? `${hasilSendiri.marginPersen.toFixed(1)}%`
                : "—"}
          </p>
        </div>
      </div>

      {/* Resep tersimpan lokal (tampil ringkas hanya bila ada) */}
      {tersimpan.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto rounded-xl border border-gray-200 bg-white px-3 py-2">
          <span className="shrink-0 text-xs font-semibold text-gray-600">Tersimpan:</span>
          {tersimpan.map((r) => (
            <div
              key={r.id}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gray-200 bg-gray-50 py-0.5 pr-1.5 pl-2.5 text-xs"
            >
              <button
                type="button"
                onClick={() => muatResep(r)}
                className="font-medium text-gray-800 hover:text-emerald-700"
              >
                {r.nama}
              </button>
              <button
                type="button"
                onClick={() => hapusResepLokal(r.id)}
                aria-label={`Hapus ${r.nama}`}
                className="rounded-full p-0.5 text-gray-400 hover:text-red-600"
              >
                <Ikon nama="silang" className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        {/* Kolom kiri: Form Resep & Bahan ringkas */}
        <div className="space-y-3 lg:col-span-8">
          {/* 1. Data Resep / Menu */}
          <section className="space-y-2.5 rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-gray-900">1. Data Resep</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={simpanResepLokal}
                  className="inline-flex min-h-8 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-white"
                >
                  Simpan Lokal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResep({ ...RESEP_AWAL, bahan: [buatBaris()] });
                    setInfoSimpan("");
                  }}
                  className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Reset
                </button>
              </div>
            </div>

            {infoSimpan && (
              <p role="status" className="rounded-lg bg-green-50 px-2.5 py-1 text-xs text-green-700">
                {infoSimpan}
              </p>
            )}

            <div className="grid grid-cols-12 gap-2.5">
              <label className="col-span-12 block text-xs font-medium text-gray-700 sm:col-span-6">
                Nama menu jualan
                <input
                  type="text"
                  value={resep.nama}
                  onChange={(e) => setResep((p) => ({ ...p, nama: e.target.value }))}
                  placeholder="Mis. Kopi Susu, Mie Ayam"
                  className={INPUT_CLS}
                />
              </label>

              <label className="col-span-5 block text-xs font-medium text-gray-700 sm:col-span-3">
                Porsi / resep
                <input
                  type="text"
                  inputMode="numeric"
                  value={resep.porsi}
                  onChange={(e) => setResep((p) => ({ ...p, porsi: e.target.value }))}
                  placeholder="10"
                  className={`${INPUT_CLS} font-mono tabular-nums`}
                />
              </label>

              <label className="col-span-7 block text-xs font-medium text-gray-700 sm:col-span-3">
                Harga jual (Rp)
                <input
                  type="text"
                  inputMode="numeric"
                  value={resep.hargaJual}
                  onChange={(e) => setResep((p) => ({ ...p, hargaJual: e.target.value }))}
                  placeholder="15000"
                  className={`${INPUT_CLS} font-mono tabular-nums`}
                />
              </label>
            </div>
          </section>

          {/* 2. Daftar Bahan Ringkas */}
          <section className="rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-3 py-2.5 sm:px-4">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  2. Bahan Baku &amp; Kemasan ({resep.bahan.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={tambahBaris}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <Ikon nama="tambah" className="h-3.5 w-3.5" />
                <span>Tambah Bahan</span>
              </button>
            </div>

            <div className="divide-y divide-gray-200">
              {bahanDenganRekomendasi.map(({ baris, utama }, idx) => {
                const biayaBaris = hasilSendiri.rincian[idx]?.biaya ?? 0;
                const hargaKetik = Number(String(baris.hargaSatuan || "").replace(",", "."));
                const adaHemat =
                  utama != null &&
                  utama.hargaSatuanCocok != null &&
                  Number.isFinite(hargaKetik) &&
                  hargaKetik > 0 &&
                  hargaKetik > utama.hargaSatuanCocok;
                const selisihSatuan = adaHemat ? Math.round(hargaKetik - utama.hargaSatuanCocok) : 0;

                return (
                  <div key={baris.id} className="space-y-2 p-3 sm:px-4">
                    {/* Baris header mini: nomor, total biaya baris, tombol hapus */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-gray-500">#{idx + 1}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold tabular-nums text-gray-900">
                          {rupiah(Math.round(biayaBaris))}
                        </span>
                        <button
                          type="button"
                          onClick={() => hapusBaris(baris.id)}
                          aria-label={`Hapus bahan ${idx + 1}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition-colors hover:border-red-200 hover:text-red-700"
                        >
                          <Ikon nama="silang" className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Grid input padat: Nama, Takaran, Satuan, Harga */}
                    <div className="grid grid-cols-12 gap-2">
                      <label className="col-span-12 block text-[11px] font-medium text-gray-600 sm:col-span-5">
                        Nama bahan / kemasan
                        <input
                          type="text"
                          value={baris.nama}
                          onChange={(e) => ubahBahan(baris.id, { nama: e.target.value })}
                          placeholder="Mis. Gula pasir, kopi, cup 16 oz"
                          className={INPUT_CLS}
                        />
                      </label>

                      <label className="col-span-4 block text-[11px] font-medium text-gray-600 sm:col-span-2">
                        Takaran
                        <input
                          type="text"
                          inputMode="decimal"
                          value={baris.takaran}
                          onChange={(e) => ubahBahan(baris.id, { takaran: e.target.value })}
                          placeholder="0.5"
                          className={`${INPUT_CLS} font-mono tabular-nums`}
                        />
                      </label>

                      <label className="col-span-3 block text-[11px] font-medium text-gray-600 sm:col-span-2">
                        Satuan
                        <select
                          value={baris.satuan}
                          onChange={(e) => ubahBahan(baris.id, { satuan: e.target.value })}
                          className={INPUT_CLS}
                        >
                          {SATUAN_HPP.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="col-span-5 block text-[11px] font-medium text-gray-600 sm:col-span-3">
                        Harga/{baris.satuan} (Rp)
                        <input
                          type="text"
                          inputMode="numeric"
                          value={baris.hargaSatuan}
                          onChange={(e) => ubahBahan(baris.id, { hargaSatuan: e.target.value })}
                          placeholder="15000"
                          className={`${INPUT_CLS} font-mono tabular-nums`}
                        />
                      </label>
                    </div>

                    {/* Pilihan katalog Kulakno + strip rekomendasi 1 baris */}
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                      <select
                        aria-label={`Ambil bahan #${idx + 1} dari Kulakno`}
                        value={baris.produkId}
                        onChange={(e) => pilihProdukKatalog(baris, e.target.value)}
                        className="h-8 w-full rounded-lg border border-gray-200 bg-gray-50 px-2 text-xs text-gray-700 focus:border-emerald-800 sm:w-56 sm:shrink-0"
                      >
                        <option value="">Bandingkan produk Kulakno...</option>
                        {produkList.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nama} ({rupiah(p.harga)})
                          </option>
                        ))}
                      </select>

                      {utama && (
                        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs">
                          <p className="min-w-0 truncate text-gray-800">
                            <span className="font-semibold text-emerald-700">{utama.produk.nama}</span>
                            {utama.hargaSatuanCocok != null ? (
                              <>
                                {" · "}
                                <span className="font-mono font-semibold">{rupiah(utama.hargaSatuanCocok)}/{baris.satuan}</span>
                                {adaHemat && (
                                  <span className="font-semibold text-emerald-700">
                                    {" "}(hemat {rupiah(selisihSatuan)})
                                  </span>
                                )}
                              </>
                            ) : (
                              <> · <span className="font-mono">{rupiah(utama.produk.harga)}/slot</span></>
                            )}
                          </p>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {utama.hargaSatuanCocok != null && (
                              <button
                                type="button"
                                onClick={() =>
                                  ubahBahan(baris.id, {
                                    produkId: utama.produk.id,
                                    hargaSatuan: String(utama.hargaSatuanCocok),
                                  })
                                }
                                className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                              >
                                Pakai
                              </button>
                            )}
                            <Link
                              href={`/produk/${utama.produk.id}`}
                              className="rounded border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-gray-50"
                            >
                              Slot
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-200 p-2.5 text-center sm:px-4">
              <button
                type="button"
                onClick={tambahBaris}
                className="inline-flex min-h-8 w-full items-center justify-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-white sm:w-auto"
              >
                <Ikon nama="tambah" className="h-3.5 w-3.5" />
                <span>Tambah Baris Bahan</span>
              </button>
            </div>
          </section>
        </div>

        {/* Kolom kanan: Ringkasan Hasil & Rekomendasi */}
        <div className="space-y-3 lg:sticky lg:top-20 lg:col-span-4">
          <section className="space-y-2.5 rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
            <h2 className="text-sm font-semibold text-gray-900">Hasil Simulasi HPP</h2>

            {!hasilSendiri.valid ? (
              <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                {hasilSendiri.error}
              </p>
            ) : (
              <div className="space-y-2.5">
                <dl className="divide-y divide-gray-200 text-xs sm:text-sm">
                  <div className="flex justify-between gap-2 py-1.5 first:pt-0">
                    <dt className="text-gray-600">Total biaya bahan</dt>
                    <dd className="font-mono font-semibold tabular-nums text-gray-900">
                      {rupiah(Math.round(hasilSendiri.totalBiaya))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 py-1.5">
                    <dt className="font-medium text-gray-800">HPP per porsi</dt>
                    <dd className="font-mono text-lg font-bold tabular-nums text-gray-900">
                      {rupiah(Math.round(hasilSendiri.hppPerPorsi))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 py-1.5">
                    <dt className="text-gray-600">Laba kotor / porsi</dt>
                    <dd
                      className={`font-mono font-semibold tabular-nums ${
                        hasilSendiri.labaPerPorsi != null && hasilSendiri.labaPerPorsi < 0
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {hasilSendiri.labaPerPorsi == null
                        ? "Isi harga jual > 0"
                        : rupiah(Math.round(hasilSendiri.labaPerPorsi))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 py-1.5 last:pb-0">
                    <dt className="text-gray-600">Margin (%)</dt>
                    <dd
                      className={`font-mono font-bold tabular-nums ${
                        hasilSendiri.marginPersen != null && hasilSendiri.marginPersen < 0
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {hasilSendiri.marginPersen == null
                        ? "—"
                        : `${hasilSendiri.marginPersen.toFixed(1)}%`}
                    </dd>
                  </div>
                </dl>

                {hasilPatungan?.valid && (
                  <div className="space-y-1 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs">
                    <p className="font-semibold text-emerald-700">Pakai Patungan Kulakno:</p>
                    <div className="flex justify-between">
                      <span className="text-gray-700">HPP Patungan / porsi</span>
                      <span className="font-mono font-bold tabular-nums text-emerald-700">
                        {rupiah(Math.round(hasilPatungan.hppPerPorsi))}
                      </span>
                    </div>
                    {hasilPatungan.marginPersen != null && (
                      <div className="flex justify-between">
                        <span className="text-gray-700">Margin baru</span>
                        <span className="font-mono font-bold tabular-nums text-emerald-700">
                          {hasilPatungan.marginPersen.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {hematPerPorsi > 0 && (
                      <p className="border-t border-emerald-200 pt-1 font-semibold text-emerald-700">
                        Hemat {rupiah(Math.round(hematPerPorsi))}/porsi ({rupiah(Math.round(hasilSendiri.totalBiaya - hasilPatungan.totalBiaya))}/resep)
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <p className="border-t border-gray-200 pt-2 text-[11px] text-gray-500">
              Resep tidak dikirim ke server · biaya operasional belum dihitung.
            </p>
          </section>

          <section className="space-y-2 rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-gray-900">Rekomendasi Katalog</h2>
              <Link href="/katalog" className="text-xs font-medium text-emerald-700 hover:underline">
                Semua produk
              </Link>
            </div>

            {rekomendasiUnik.length === 0 ? (
              <p className="text-xs leading-relaxed text-gray-500">
                Ketik nama bahan (mis. <em>gula</em>, <em>kopi</em>, <em>saus</em>, <em>cup</em>) untuk melihat stok patungan yang cocok.
              </p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {rekomendasiUnik.map(({ produk: p, info }) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 py-2 text-xs first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">{p.nama}</p>
                      <p className="text-[11px] text-gray-600">
                        <span className="font-mono font-semibold text-emerald-700">{rupiah(p.harga)}</span>/slot
                        {info ? ` (~${rupiah(info.hargaPerUnit)}/${info.satuan})` : ""} · Sisa {p.sisa_slot}
                      </p>
                    </div>
                    <Link
                      href={`/produk/${p.id}`}
                      className="inline-flex min-h-7 shrink-0 items-center rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      Lihat
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
