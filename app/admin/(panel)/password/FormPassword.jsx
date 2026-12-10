"use client";
import { useActionState, useState } from "react";
import { gantiPassword } from "./actions";

export default function FormPassword() {
  const [state, action, pending] = useActionState(gantiPassword, null);
  const [lokal, setLokal] = useState("");

  // validasi klien: jangan kirim bila tidak valid
  function cek(e) {
    const f = new FormData(e.currentTarget);
    const baru = f.get("baru"), konf = f.get("konfirmasi");
    if (baru.length < 8) { e.preventDefault(); return setLokal("Password baru minimal 8 karakter."); }
    if (baru !== konf) { e.preventDefault(); return setLokal("Konfirmasi password tidak sama."); }
    setLokal("");
  }

  return (
    <form action={action} onSubmit={cek} className="space-y-3">
      <label className="block text-sm font-medium">Password baru
        <input name="baru" type="password" minLength={8} required autoComplete="new-password" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800" />
      </label>
      <label className="block text-sm font-medium">Konfirmasi password baru
        <input name="konfirmasi" type="password" required autoComplete="new-password" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800" />
      </label>
      {(lokal || state?.error) && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{lokal || state.error}</p>}
      {!lokal && state?.sukses && <p role="status" className="rounded-lg bg-green-50 p-2.5 text-sm text-green-700">{state.sukses}</p>}
      <button disabled={pending} className="min-h-10 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan Password"}
      </button>
    </form>
  );
}
