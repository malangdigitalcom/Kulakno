"use client";
import { useActionState } from "react";
import { simpanPengaturan } from "./actions";

const c = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800";
export default function FormPengaturan({ awal }) {
  const [s, action, pending] = useActionState(simpanPengaturan, null);
  const v = s?.values ?? awal, e = s?.errors ?? {};
  const F = ({ n, l, area }) => (
    <label className="block text-sm font-medium">{l}
      {area ? <textarea name={n} defaultValue={v[n]} rows={2} className={c} /> : <input name={n} defaultValue={v[n]} className={c} />}
      {e[n] && <span role="alert" className="mt-1 block text-xs font-normal text-red-600">{e[n]}</span>}
    </label>
  );
  return (
    <form action={action} className="grid max-w-xl gap-3.5 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      {F({ n: "nama", l: "Nama layanan" })}{F({ n: "wa", l: "Nomor WhatsApp CS" })}{F({ n: "jam_buka", l: "Jam operasional" })}{F({ n: "alamat", l: "Alamat titik ambil", area: true })}
      {s?.sukses && <p role="status" className="rounded-lg bg-green-50 p-2.5 text-sm text-green-700">{s.sukses}</p>}
      <button disabled={pending} className="min-h-10 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">{pending ? "Menyimpan..." : "Simpan"}</button>
    </form>
  );
}
