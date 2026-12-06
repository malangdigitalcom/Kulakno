"use client";
import { useActionState } from "react";
import { tanyaProduk } from "@/app/produk/[id]/actions";
import Ikon from "@/components/Ikon";

export default function TanyaAI({ produkId }) {
  const [s, action, pending] = useActionState(tanyaProduk, null);
  return (
    <section className="space-y-2 rounded-xl border bg-white p-4">
      <h2 className="flex items-center gap-2 font-bold"><Ikon nama="ai" className="h-4 w-4 text-emerald-700" />Tanya asisten AI tentang produk ini</h2>
      <form action={action} className="flex gap-2">
        <input type="hidden" name="produk_id" value={produkId} />
        <input name="pertanyaan" maxLength={200} defaultValue={s?.pertanyaan ?? ""} placeholder="Mis. isi per dus berapa? (maks 200 karakter)" className="min-w-0 flex-1 rounded border px-3 py-2" />
        <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white disabled:opacity-60">{pending ? "Menjawab..." : "Tanya"}</button>
      </form>
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
      {s?.jawaban && <p className="whitespace-pre-line rounded bg-emerald-50 p-3 text-sm text-gray-800">{s.jawaban}</p>}
      <p className="text-xs text-gray-500">Jawaban AI hanya berdasar data produk dan bisa keliru — konfirmasi ke CS bila perlu.</p>
    </section>
  );
}
