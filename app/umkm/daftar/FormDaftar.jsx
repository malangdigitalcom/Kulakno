"use client";
import { useActionState } from "react";
import { daftarUmkm } from "../actions";

export default function FormDaftar({ next }) {
  const [s, action, pending] = useActionState(daftarUmkm, null);
  const v = s?.values ?? {}, e = s?.errors ?? {};
  const F = ({ n, l, type = "text", auto }) => (
    <label className="block text-sm font-medium">{l}
      <input name={n} type={type} defaultValue={type === "password" ? "" : v[n] ?? ""} autoComplete={auto} className="mt-1 w-full rounded-lg border px-3 py-2" />
      {e[n] && <span role="alert" className="block text-xs font-normal text-red-600">{e[n]}</span>}
    </label>
  );
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={next} />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {F({ n: "nama_umkm", l: "Nama UMKM / usaha" })}{F({ n: "nama_pemilik", l: "Nama pemilik" })}
      {F({ n: "kontak", l: "No. WhatsApp / HP", auto: "tel" })}{F({ n: "email", l: "Email", type: "email", auto: "email" })}
      {F({ n: "password", l: "Password (min. 8 karakter)", type: "password", auto: "new-password" })}
      {e._form && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{e._form}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white disabled:opacity-60">{pending ? "Mendaftar..." : "Daftar akun UMKM"}</button>
    </form>
  );
}
