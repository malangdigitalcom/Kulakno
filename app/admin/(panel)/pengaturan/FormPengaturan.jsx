"use client";
import { useActionState } from "react";
import { simpanPengaturan } from "./actions";

const c = "mt-1 w-full rounded border px-3 py-2";
export default function FormPengaturan({ awal }) {
  const [s, action, pending] = useActionState(simpanPengaturan, null);
  const v = s?.values ?? awal, e = s?.errors ?? {};
  const F = ({ n, l, area }) => (
    <label className="block text-sm font-medium">{l}
      {area ? <textarea name={n} defaultValue={v[n]} rows={2} className={c} /> : <input name={n} defaultValue={v[n]} className={c} />}
      {e[n] && <span role="alert" className="block text-xs font-normal text-red-600">{e[n]}</span>}
    </label>
  );
  return (
    <form action={action} className="grid max-w-xl gap-3 rounded-xl border bg-white p-4">
      {F({ n: "nama", l: "Nama layanan" })}{F({ n: "wa", l: "Nomor WhatsApp CS" })}{F({ n: "jam_buka", l: "Jam operasional" })}{F({ n: "alamat", l: "Alamat titik ambil", area: true })}
      {s?.sukses && <p role="status" className="text-sm text-green-700">{s.sukses}</p>}
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Simpan</button>
    </form>
  );
}
