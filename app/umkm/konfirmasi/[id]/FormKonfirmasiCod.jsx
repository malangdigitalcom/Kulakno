"use client";
import { useActionState, useState, useTransition } from "react";
import jsQR from "jsqr";
import { METODE_LUNAS, nomorBayarCod } from "@/lib/po";
import { rupiah } from "@/lib/format";
import { lunasiDanTerimaPesanan, verifikasiBarcodePesanan } from "../../actions";
import Ikon from "@/components/Ikon";

async function bacaBarcodeDariGambar(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca gambar."));
      el.src = url;
    });

    const maks = 1400;
    const skala = Math.min(1, maks / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * skala));
    const h = Math.max(1, Math.round(img.height * skala));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const qr = jsQR(imgData.data, w, h, { inversionAttempts: "attemptBoth" });
    if (qr?.data) return qr.data;

    // Cadangan untuk barcode 1D Code 128 di browser yang mendukung BarcodeDetector
    if (typeof window !== "undefined" && "BarcodeDetector" in window) {
      try {
        const det = new window.BarcodeDetector({ formats: ["qr_code", "code_128"] });
        const hasil = await det.detect(canvas);
        if (hasil?.[0]?.rawValue) return hasil[0].rawValue;
      } catch {
        /* abaikan jika format tidak didukung */
      }
    }
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function FormKonfirmasiCod({
  id,
  namaUmkm,
  kodeInvoice,
  sisaCod,
  terverifikasiAwal = false,
  kodeAwal = "",
  pesanErrorAwal = "",
}) {
  const [stateBayar, actionBayar, pendingBayar] = useActionState(lunasiDanTerimaPesanan, null);
  const [terverifikasi, setTerverifikasi] = useState(terverifikasiAwal);
  const [kodeTerverifikasi, setKodeTerverifikasi] = useState(kodeAwal);
  const [scanError, setScanError] = useState(pesanErrorAwal);
  const [kodeManual, setKodeManual] = useState("");
  const [dragAktif, setDragAktif] = useState(false);
  const [memeriksa, startTransisi] = useTransition();

  function prosesVerifikasi(hasilScan) {
    setScanError("");
    startTransisi(async () => {
      const res = await verifikasiBarcodePesanan(id, hasilScan);
      if (!res?.cocok) {
        setTerverifikasi(false);
        setKodeTerverifikasi("");
        setScanError(res?.error || "Barcode tidak cocok. Tidak dapat masuk simulasi pembayaran.");
        return;
      }
      setKodeTerverifikasi(res.kode);
      setTerverifikasi(true);
    });
  }

  async function tanganiFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setScanError("Pilih file gambar/foto barcode Surat Jalan.");
      return;
    }
    setScanError("");
    try {
      const teks = await bacaBarcodeDariGambar(file);
      if (!teks) {
        setScanError("QR Code / Barcode tidak terbaca pada gambar. Pastikan foto jelas, tidak buram, dan tidak terpotong.");
        return;
      }
      prosesVerifikasi(teks);
    } catch {
      setScanError("Gagal memproses gambar barcode. Coba foto ulang dengan pencahayaan cukup.");
    }
  }

  function onPaste(e) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        tanganiFile(item.getAsFile());
        break;
      }
    }
  }

  // Tahap 1: Scan Area wajib cocok akun UMKM & pesanan sebelum simulasi bayar muncul
  if (!terverifikasi) {
    return (
      <div
        onPaste={onPaste}
        onDragOver={(e) => {
          e.preventDefault();
          setDragAktif(true);
        }}
        onDragLeave={() => setDragAktif(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragAktif(false);
          tanganiFile(e.dataTransfer?.files?.[0]);
        }}
        className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5"
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Langkah 1 · Scan Barcode Surat Jalan
          </p>
          <h2 className="text-base font-bold text-gray-900">
            Verifikasi Akun UMKM ({namaUmkm})
          </h2>
          <p className="text-xs leading-relaxed text-gray-600">
            Scan QR Code / foto barcode pada Surat Jalan. Simulasi pembayaran COD hanya terbuka jika barcode cocok dengan pesanan dan akun UMKM Anda.
          </p>
        </div>

        <div
          className={`space-y-3 rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
            dragAktif ? "border-emerald-800 bg-emerald-50" : "border-emerald-600 bg-emerald-50"
          }`}
        >
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-emerald-700">
            <Ikon nama="cari" className="h-6 w-6" />
          </span>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900">Area Scan Barcode / QR Code</p>
            <p className="text-xs text-gray-600">
              Buka kamera HP untuk memotret QR Surat Jalan, unggah foto, atau tempel gambar (Ctrl+V).
            </p>
          </div>

          <label className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 sm:w-auto">
            <Ikon nama="gambar" className="h-4 w-4" />
            <span>{memeriksa ? "Mencocokkan barcode..." : "Scan Kamera / Pilih Foto Barcode"}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              disabled={memeriksa}
              onChange={(e) => {
                tanganiFile(e.target.files?.[0]);
                e.target.value = "";
              }}
              className="sr-only"
            />
          </label>
        </div>

        {scanError && (
          <div role="alert" className="space-y-1 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:text-sm">
            <p className="font-semibold">Verifikasi Gagal — Tidak Cocok</p>
            <p>{scanError}</p>
          </div>
        )}

        <details className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs">
          <summary className="cursor-pointer font-medium text-gray-700">
            Kamera tidak bisa memindai? Cocokkan kode barcode secara manual
          </summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              prosesVerifikasi(kodeManual);
            }}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={kodeManual}
              onChange={(e) => setKodeManual(e.target.value.toUpperCase())}
              placeholder="Masukkan kode (mis. KLN-A1B2C3D4)"
              aria-label="Kode barcode surat jalan"
              className="min-h-10 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 font-mono text-sm uppercase tracking-wider focus:border-emerald-800"
            />
            <button
              type="submit"
              disabled={memeriksa || !kodeManual.trim()}
              className="min-h-10 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-50"
            >
              {memeriksa ? "Mencocokkan..." : "Cocokkan Kode"}
            </button>
          </form>
        </details>
      </div>
    );
  }

  // Tahap 2: Cocok -> Buka Simulasi Pembayaran Pelunasan COD
  return (
    <form action={actionBayar} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="kode" value={kodeTerverifikasi} />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700">
            <Ikon nama="centang" className="h-4 w-4" />
          </span>
          <div>
            <p className="font-semibold">Barcode &amp; Akun UMKM Cocok</p>
            <p className="font-mono text-[11px] text-gray-700">
              {namaUmkm} · Kode: {kodeTerverifikasi}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setTerverifikasi(false);
            setKodeTerverifikasi("");
            setScanError("");
          }}
          className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          Scan Ulang
        </button>
      </div>

      <fieldset className="space-y-2 text-sm">
        <legend className="mb-1 font-semibold text-gray-900">
          Langkah 2 · Simulasi Pembayaran Sisa COD ({rupiah(sisaCod)})
        </legend>
        {METODE_LUNAS.map((m, i) => (
          <label
            key={m.id}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 transition-colors hover:bg-white"
          >
            <input type="radio" name="metode" value={m.id} defaultChecked={i === 0} className="mt-1 shrink-0" />
            <div className="min-w-0">
              <p className="font-medium text-gray-900">{m.label}</p>
              <p className="mt-0.5 font-mono text-xs text-gray-500">
                Kode Bayar: {nomorBayarCod(m.id, kodeInvoice)}
              </p>
            </div>
          </label>
        ))}
      </fieldset>

      {stateBayar?.error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {stateBayar.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pendingBayar}
        className="min-h-11 w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        {pendingBayar ? "Memproses pelunasan..." : "Konfirmasi Terima & Simulasikan Bayar Lunas COD"}
      </button>
    </form>
  );
}
