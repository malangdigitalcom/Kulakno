"use client";
import { useActionState, useEffect, useState } from "react";
import { simpanAlamatUmkm } from "./actions";
import { buatGoogleMapsUrlDariAlamat } from "@/lib/validasi";
import Ikon from "@/components/Ikon";

export default function AlamatUmkmCard({ alamatAwal = "", mapsAwal = "", terkunciPengiriman = false }) {
  const [state, action, pending] = useActionState(simpanAlamatUmkm, null);
  const alamatTersimpan = state?.values?.alamat ?? alamatAwal;
  const mapsTersimpan = state?.values?.maps_url ?? mapsAwal;
  const lengkap = Boolean(alamatTersimpan && mapsTersimpan && /^https:\/\//i.test(mapsTersimpan));

  const [alamatKetik, setAlamatKetik] = useState(alamatTersimpan);
  const [bukaEdit, setBukaEdit] = useState(false);

  useEffect(() => {
    if (state?.sukses && !state?.errors) setBukaEdit(false);
  }, [state]);

  const sedangEdit = !terkunciPengiriman && (bukaEdit || Boolean(state?.errors));
  const e = state?.errors ?? {};
  const previewMaps = alamatKetik.trim().length >= 10 ? buatGoogleMapsUrlDariAlamat(alamatKetik) : "";
  const isOtomatis = mapsTersimpan === buatGoogleMapsUrlDariAlamat(alamatTersimpan);
  const manualDefault = !isOtomatis ? mapsTersimpan : "";

  return (
    <div className="border-t border-gray-200 pt-3">
      {!sedangEdit ? (
        <div className="space-y-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Ikon nama="pin" className="h-4 w-4" />
              </span>
              {lengkap ? (
                <div className="min-w-0 text-xs sm:text-sm">
                  <p className="break-words font-medium text-gray-900">{alamatTersimpan}</p>
                  <a
                    href={mapsTersimpan}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
                  >
                    <Ikon nama="tautan" className="h-3.5 w-3.5" />
                    <span>Lihat Tag Lokasi Google Maps</span>
                  </a>
                </div>
              ) : (
                <div className="min-w-0 text-xs">
                  <p className="font-medium text-gray-800">Alamat usaha belum dilengkapi</p>
                  <p className="mt-0.5 text-gray-500">
                    Isi alamat lengkap atau Plus Code; tag Google Maps dibuat otomatis.
                  </p>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {state?.sukses && (
                <span role="status" className="text-xs font-medium text-green-700">
                  Tersimpan
                </span>
              )}
              {terkunciPengiriman ? (
                <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
                  <Ikon nama="gembok" className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Alamat dikunci saat dikirim</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAlamatKetik(alamatTersimpan);
                    setBukaEdit(true);
                  }}
                  className={`inline-flex min-h-9 w-full items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:w-auto ${
                    lengkap
                      ? "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      : "border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 hover:bg-white"
                  }`}
                >
                  {lengkap ? "Ubah Alamat" : "Lengkapi Alamat"}
                </button>
              )}
            </div>
          </div>

          {terkunciPengiriman && (
            <p className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs leading-relaxed text-gray-600">
              <strong className="font-semibold text-gray-800">SOP Pengiriman:</strong> Perubahan alamat dan tag Google Maps dikunci sementara karena ada pesanan berstatus <strong className="text-gray-800">Dikirim</strong>, agar tujuan pengantaran dan COD tidak berubah di tengah jalan.
            </p>
          )}
        </div>
      ) : (
        <form action={action} className="space-y-3">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Ikon nama="pin" className="h-4 w-4" />
              </span>
              <p className="text-sm font-semibold text-gray-900">Alamat Usaha &amp; Tag Maps</p>
            </div>
            {previewMaps && (
              <a
                href={previewMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <Ikon nama="tautan" className="h-3.5 w-3.5" />
                <span>Cek di Google Maps</span>
              </a>
            )}
          </div>

          <label className="block text-xs font-medium text-gray-800">
            Alamat lengkap (sertakan jalan, kecamatan, kota, atau Plus Code)
            <textarea
              name="alamat"
              rows={2}
              value={alamatKetik}
              onChange={(ev) => setAlamatKetik(ev.target.value)}
              placeholder="Contoh: Jl. Raya Sutojayan, Pakisaji, Kab. Malang"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800"
            />
            {e.alamat && <span role="alert" className="mt-1 block font-normal text-red-600">{e.alamat}</span>}
          </label>

          <details open={Boolean(e.maps_url || manualDefault)} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs">
            <summary className="cursor-pointer font-medium text-gray-700">
              Titik Maps kurang pas? Atur link/koordinat manual (opsional)
            </summary>
            <label className="mt-2 block text-xs font-medium text-gray-800">
              Link Google Maps atau koordinat (lat, lng)
              <input
                name="maps_url"
                type="text"
                defaultValue={manualDefault}
                placeholder="Contoh: -8.0658, 112.4594 atau https://maps.app.goo.gl/..."
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm focus:border-emerald-800"
              />
              {e.maps_url && <span role="alert" className="mt-1 block font-normal text-red-600">{e.maps_url}</span>}
            </label>
          </details>

          <p className="text-xs text-gray-500">
            SOP Alamat: Pastikan alamat sudah sesuai sebelum pesanan berstatus <strong>Dikirim</strong>, karena perubahan alamat dikunci selama pengiriman berlangsung.
          </p>

          {e._form && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">{e._form}</p>}
          {state?.sukses && !e._form && (
            <p role="status" className="rounded-lg bg-green-50 p-2.5 text-xs text-green-700">{state.sukses}</p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-9 w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
            >
              {pending ? "Menyimpan..." : "Simpan Alamat"}
            </button>
            <button
              type="button"
              onClick={() => setBukaEdit(false)}
              className="inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto"
            >
              Batal
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
