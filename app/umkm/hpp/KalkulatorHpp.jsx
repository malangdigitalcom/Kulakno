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
    setInfoSimpan(`"${namaResep}" disimpan di browser ini.`);
    setTimeout(() => setInfoSimpan(""), 3000);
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
      ...(hargaCocok !== null && !baris.hargaSatuan
        ? { hargaSatuan: String(Math.round(hargaCocok)) }
        : {}),
    });
  }

  // Hitung HPP versi input pengguna & versi rekomendasi patungan Kulakno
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
        hargaSatuanCocok: hargaSatuanCocok !== null ? Math.round(hargaSatuanCocok) : null,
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

  // Kumpulan unik produk katalog yang direkomendasikan dari seluruh bahan resep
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
    <div className="space-y-5">
      {/* Jaminan privasi resep */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-gray-800 sm:p-4">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700">
          <Ikon nama="gembok" className="h-4 w-4" />
        </span>
        <div>
          <p className="font-semibold text-emerald-700">
            Simulasi Rahasia — Resep Tidak Pernah Dikirim ke Server
          </p>
          <p className="mt-0.5 leading-relaxed text-gray-700">
            Seluruh komposisi resep dan angka biaya dihitung langsung di browser Anda (bisa disimpan lokal di perangkat ini), dan otomatis mencocokkan bahan dengan rekomendasi produk patungan di katalog Kulakno.
          </p>
        </div>
      </div>

      {/* Daftar resep tersimpan di browser */}
      {tersimpan.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-3.5">
          <p className="mb-2 text-xs font-semibold text-gray-700">
            Resep tersimpan di perangkat ini (lokal):
          </p>
          <div className="flex flex-wrap gap-2">
            {tersimpan.map((r) => (
              <div
                key={r.id}
                className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 pl-3 pr-1.5 py-1 text-xs"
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
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Kolom kiri: Form Resep & Bahan */}
        <div className="space-y-4 lg:col-span-7">
          {/* Kartu Resep */}
          <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-gray-900">1. Data Resep / Menu</h2>
              <div className="flex flex-wrap gap-1.5">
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
              <p role="status" className="rounded-lg bg-green-50 px-3 py-1.5 text-xs text-green-700">
                {infoSimpan}
              </p>
            )}

            <label className="block text-xs font-medium text-gray-800">
              Nama produk / menu jualan
              <input
                type="text"
                value={resep.nama}
                onChange={(e) => setResep((p) => ({ ...p, nama: e.target.value }))}
                placeholder="Mis. Mie Ayam Jamur, Kopi Susu Literan, Martabak Mini"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-gray-800">
                Jumlah porsi per resep
                <input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={resep.porsi}
                  onChange={(e) => setResep((p) => ({ ...p, porsi: e.target.value }))}
                  placeholder="10"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-800"
                />
              </label>

              <label className="block text-xs font-medium text-gray-800">
                Harga jual per porsi (Rp)
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={resep.hargaJual}
                  onChange={(e) => setResep((p) => ({ ...p, hargaJual: e.target.value }))}
                  placeholder="15000"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-800"
                />
              </label>
            </div>
          </section>

          {/* Kartu Daftar Bahan */}
          <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-gray-900">2. Komposisi Bahan Baku &amp; Kemasan</h2>
                <p className="text-xs text-gray-500">
                  Ketik nama bahan atau pilih produk dari Kulakno untuk melihat penghematan.
                </p>
              </div>
              <button
                type="button"
                onClick={tambahBaris}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <Ikon nama="tambah" className="h-3.5 w-3.5" />
                <span>Tambah Bahan</span>
              </button>
            </div>

            <div className="space-y-3">
              {bahanDenganRekomendasi.map(({ baris, hasilCari, utama }, idx) => {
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
                  <div
                    key={baris.id}
                    className="space-y-2.5 rounded-xl border border-gray-200 bg-gray-50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-gray-600">
                        Bahan #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold tabular-nums text-gray-800">
                          {rupiah(Math.round(biayaBaris))}
                        </span>
                        <button
                          type="button"
                          onClick={() => hapusBaris(baris.id)}
                          aria-label={`Hapus bahan ${idx + 1}`}
                          className="rounded-lg border border-red-200 bg-white px-2 py-1 text-xs font-medium text-red-700 hover:bg-gray-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <label className="block text-xs font-medium text-gray-800">
                        Nama bahan / kemasan
                        <input
                          type="text"
                          value={baris.nama}
                          onChange={(e) => ubahBahan(baris.id, { nama: e.target.value })}
                          placeholder="Mis. Kecap Manis, Saus Tomat, Cup 16 oz"
                          className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm focus:border-emerald-800"
                        />
                      </label>

                      <label className="block text-xs font-medium text-gray-800">
                        Ambil dari Kulakno (opsional)
                        <select
                          value={baris.produkId}
                          onChange={(e) => pilihProdukKatalog(baris, e.target.value)}
                          className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm focus:border-emerald-800"
                        >
                          <option value="">— Cocokkan otomatis dari nama —</option>
                          {produkList.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nama} ({rupiah(p.harga)})
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <label className="block text-xs font-medium text-gray-800">
                        Takaran
                        <input
                          type="number"
                          min={0}
                          step="any"
                          inputMode="decimal"
                          value={baris.takaran}
                          onChange={(e) => ubahBahan(baris.id, { takaran: e.target.value })}
                          placeholder="0.5"
                          className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 font-mono text-sm tabular-nums focus:border-emerald-800"
                        />
                      </label>

                      <label className="block text-xs font-medium text-gray-800">
                        Satuan
                        <select
                          value={baris.satuan}
                          onChange={(e) => ubahBahan(baris.id, { satuan: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm focus:border-emerald-800"
                        >
                          {SATUAN_HPP.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="col-span-2 block text-xs font-medium text-gray-800 sm:col-span-1">
                        Harga eceran / {baris.satuan} (Rp)
                        <input
                          type="number"
                          min={0}
                          inputMode="numeric"
                          value={baris.hargaSatuan}
                          onChange={(e) => ubahBahan(baris.id, { hargaSatuan: e.target.value })}
                          placeholder="15000"
                          className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 font-mono text-sm tabular-nums focus:border-emerald-800"
                        />
                      </label>
                    </div>

                    {/* Kotak ajakan patungan / rekomendasi produk katalog untuk bahan ini */}
                    {utama && (
                      <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-emerald-700">
                              Rekomendasi Katalog: {utama.produk.nama}
                            </p>
                            <p className="mt-0.5 text-gray-700">
                              {utama.hargaSatuanCocok != null ? (
                                <>
                                  Patungan: <strong className="font-mono">{rupiah(utama.hargaSatuanCocok)}/{baris.satuan}</strong>
                                  {adaHemat && (
                                    <span className="font-semibold text-emerald-700">
                                      {" "}· lebih murah {rupiah(selisihSatuan)}/{baris.satuan} dari harga Anda
                                    </span>
                                  )}
                                </>
                              ) : (
                                <>Harga grosir: <strong className="font-mono">{rupiah(utama.produk.harga)} / slot</strong></>
                              )}{" "}
                              · Sisa slot: <strong className="font-mono">{utama.produk.sisa_slot}</strong>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {utama.hargaSatuanCocok != null && (
                            <button
                              type="button"
                              onClick={() =>
                                ubahBahan(baris.id, {
                                  produkId: utama.produk.id,
                                  hargaSatuan: String(utama.hargaSatuanCocok),
                                })
                              }
                              className="inline-flex min-h-8 items-center rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                            >
                              Pakai Harga Patungan
                            </button>
                          )}
                          <Link
                            href={`/produk/${utama.produk.id}`}
                            className="inline-flex min-h-8 items-center rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-gray-50"
                          >
                            Lihat Slot
                          </Link>
                          {hasilCari.length > 1 && (
                            <span className="self-center text-[11px] text-gray-600">
                              +{hasilCari.length - 1} produk cocok lainnya
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Kolom kanan: Hasil Langsung & Rekomendasi Produk Katalog */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
          <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="text-base font-semibold text-gray-900">Hasil Simulasi HPP</h2>

            {!hasilSendiri.valid ? (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {hasilSendiri.error}
              </p>
            ) : (
              <div className="space-y-3">
                <dl className="divide-y divide-gray-200 text-sm">
                  <div className="flex justify-between gap-3 py-2 first:pt-0">
                    <dt className="text-gray-600">Total biaya bahan</dt>
                    <dd className="font-mono font-semibold tabular-nums text-gray-900">
                      {rupiah(Math.round(hasilSendiri.totalBiaya))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="font-medium text-gray-800">HPP per porsi</dt>
                    <dd className="font-mono text-xl font-bold tabular-nums text-gray-900">
                      {rupiah(Math.round(hasilSendiri.hppPerPorsi))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-gray-600">Laba kotor / porsi</dt>
                    <dd
                      className={`font-mono font-semibold tabular-nums ${
                        hasilSendiri.labaPerPorsi !== null && hasilSendiri.labaPerPorsi < 0
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {hasilSendiri.labaPerPorsi === null
                        ? "Isi harga jual > 0"
                        : rupiah(Math.round(hasilSendiri.labaPerPorsi))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2 last:pb-0">
                    <dt className="text-gray-600">Margin (%)</dt>
                    <dd
                      className={`font-mono font-bold tabular-nums ${
                        hasilSendiri.marginPersen !== null && hasilSendiri.marginPersen < 0
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {hasilSendiri.marginPersen === null
                        ? "—"
                        : `${hasilSendiri.marginPersen.toFixed(1)}%`}
                    </dd>
                  </div>
                </dl>

                {/* Perbandingan jika ikut patungan Kulakno */}
                {hasilPatungan?.valid && (
                  <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs">
                    <p className="font-semibold text-emerald-700">
                      Jika Pakai Patungan Katalog Kulakno:
                    </p>
                    <div className="flex justify-between">
                      <span className="text-gray-700">HPP Patungan / porsi</span>
                      <span className="font-mono font-bold tabular-nums text-emerald-700">
                        {rupiah(Math.round(hasilPatungan.hppPerPorsi))}
                      </span>
                    </div>
                    {hasilPatungan.marginPersen !== null && (
                      <div className="flex justify-between">
                        <span className="text-gray-700">Margin baru</span>
                        <span className="font-mono font-bold tabular-nums text-emerald-700">
                          {hasilPatungan.marginPersen.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {hematPerPorsi > 0 && (
                      <p className="border-t border-emerald-200 pt-1.5 font-semibold text-emerald-700">
                        Hemat {rupiah(Math.round(hematPerPorsi))} / porsi ({rupiah(Math.round(hasilSendiri.totalBiaya - hasilPatungan.totalBiaya))} / resep)
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <ul className="space-y-1 border-t border-gray-200 pt-3 text-xs text-gray-500">
              <li>• Resep tidak dikirim ke server.</li>
              <li>• Tenaga kerja dan operasional belum dihitung.</li>
            </ul>
          </section>

          {/* Rekomendasi Produk Katalog Terkait Resep */}
          <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-gray-900">Rekomendasi Katalog</h2>
              <Link href="/katalog" className="text-xs font-medium text-emerald-700 hover:underline">
                Semua produk
              </Link>
            </div>

            {rekomendasiUnik.length === 0 ? (
              <p className="text-xs leading-relaxed text-gray-500">
                Ketik nama bahan di sebelah kiri (mis. <em>kecap</em>, <em>saus</em>, <em>kopi</em>, <em>cup</em>, <em>telur</em>) untuk melihat produk grosir patungan yang cocok di katalog.
              </p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {rekomendasiUnik.map(({ produk: p, info }) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">{p.nama}</p>
                      <p className="mt-0.5 text-gray-600">
                        <span className="font-mono font-semibold text-emerald-700">{rupiah(p.harga)}</span> / slot
                        {info ? ` (~${rupiah(info.hargaPerUnit)}/${info.satuan})` : ""} · Sisa{" "}
                        <span className="font-mono">{p.sisa_slot}</span>
                      </p>
                    </div>
                    <Link
                      href={`/produk/${p.id}`}
                      className="inline-flex min-h-8 shrink-0 items-center rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white transition-colors hover:bg-emerald-700"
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
