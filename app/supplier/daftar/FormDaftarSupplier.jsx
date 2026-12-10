"use client";
import { useActionState, useState } from "react";
import { daftarSupplier } from "../actions";
import { buatGoogleMapsUrlDariAlamat } from "@/lib/validasi";
import Ikon from "@/components/Ikon";

export default function FormDaftarSupplier({ next }) {
  const [s, action, pending] = useActionState(daftarSupplier, null);
  const v = s?.values ?? {}, e = s?.errors ?? {};
  const [alamat, setAlamat] = useState(v.alamat ?? "");
  const previewMaps = alamat.trim().length >= 10 ? buatGoogleMapsUrlDariAlamat(alamat) : "";

  const F = ({ n, l, type = "text", auto, placeholder }) => (
    <label className="block text-sm font-medium text-gray-800">
      {l}
      <input
        name={n}
        type={type}
        defaultValue={type === "password" ? "" : v[n] ?? ""}
        autoComplete={auto}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800"
      />
      {e[n] && <span role="alert" className="mt-1 block text-xs font-normal text-red-600">{e[n]}</span>}
    </label>
  );

  return (
    <form action={action} className="space-y-3.5">
      <input type="hidden" name="next" value={next} />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {F({ n: "nama_supplier", l: "Nama usaha / pemasok", placeholder: "Mis. CV Sumber Tani Makmur" })}
      {F({ n: "nama_pic", l: "Nama penanggung jawab" })}
      {F({ n: "kontak", l: "No. WhatsApp / HP", auto: "tel", placeholder: "08xxxxxxxxxx" })}

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-800">
          Alamat gudang / lokasi supplier
          <textarea
            name="alamat"
            rows={2}
            value={alamat}
            onChange={(ev) => setAlamat(ev.target.value)}
            autoComplete="street-address"
            placeholder="Jl. Raya Karangploso No. 8, Kab. Malang"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800"
          />
          {e.alamat && <span role="alert" className="mt-1 block text-xs font-normal text-red-600">{e.alamat}</span>}
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <span>Tag Google Maps dibuat otomatis dari alamat ini.</span>
          {previewMaps && (
            <a href={previewMaps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline">
              <Ikon nama="pin" className="h-3.5 w-3.5" />
              <span>Cek titik Google Maps</span>
            </a>
          )}
        </div>

        <details open={Boolean(e.maps_url)} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs">
          <summary className="cursor-pointer font-medium text-gray-700">
            Titik kurang pas? Isi link/koordinat Maps manual (opsional)
          </summary>
          <label className="mt-2 block text-xs font-medium text-gray-800">
            Tautan Google Maps atau koordinat
            <input
              name="maps_url"
              type="text"
              defaultValue={v.maps_url && v.maps_url !== buatGoogleMapsUrlDariAlamat(v.alamat) ? v.maps_url : ""}
              placeholder="Kosongkan untuk otomatis, atau isi -7.9467, 112.6153"
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-800"
            />
            {e.maps_url && <span role="alert" className="mt-1 block font-normal text-red-600">{e.maps_url}</span>}
          </label>
        </details>
      </div>

      {F({ n: "email", l: "Email", type: "email", auto: "email" })}
      {F({ n: "password", l: "Password (min. 8 karakter)", type: "password", auto: "new-password" })}
      {e._form && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{e._form}</p>}
      <button
        disabled={pending}
        className="min-h-10 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Mendaftar..." : "Daftar Akun Supplier"}
      </button>
    </form>
  );
}
