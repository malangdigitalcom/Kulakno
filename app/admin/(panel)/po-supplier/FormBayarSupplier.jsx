"use client";
import { useActionState, useState } from "react";
import { METODE_SUPPLIER } from "@/lib/po";
import { batalkanPoSupplier, buatDanBayarPoSupplier, tautkanSupplierProduk } from "./actions";

export function SalinTokenAdmin({ token }) {
  const [salin, setSalin] = useState(false);
  if (!token) return null;

  async function onSalin() {
    try {
      await navigator.clipboard.writeText(token);
      setSalin(true);
      setTimeout(() => setSalin(false), 2000);
    } catch {
      /* abaikan bila clipboard diblokir */
    }
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <span className="inline-block rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-emerald-700">
        {token}
      </span>
      <button
        type="button"
        onClick={onSalin}
        className="inline-flex min-h-8 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
      >
        {salin ? "Tersalin" : "Salin"}
      </button>
    </div>
  );
}

export function FormBuatBayarPo({ produkId, namaProduk }) {
  const [state, action, pending] = useActionState(buatDanBayarPoSupplier, null);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Buat PO & tandai dibayar (simulasi) untuk "${namaProduk}"?`)) {
          e.preventDefault();
        }
      }}
      className="space-y-2"
    >
      <input type="hidden" name="produk_id" value={produkId} />
      <div className="flex flex-col gap-1.5 sm:flex-row">
        <select
          name="metode"
          aria-label="Metode bayar ke supplier"
          defaultValue={METODE_SUPPLIER[0].id}
          className="h-9 flex-1 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-800 focus:border-emerald-800"
        >
          {METODE_SUPPLIER.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
        >
          {pending ? "Memproses..." : "Bayar ke Supplier"}
        </button>
      </div>
      <input
        name="catatan"
        placeholder="Catatan transfer (opsional)"
        maxLength={160}
        className="h-8 w-full rounded-lg border border-gray-200 bg-gray-50 px-2.5 text-xs text-gray-800 focus:border-emerald-800"
      />
      {state?.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
    </form>
  );
}

export function FormBatalPo({ id, kodePo }) {
  const [state, action, pending] = useActionState(batalkanPoSupplier, null);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Batalkan ${kodePo}? Pesanan UMKM terkait akan kembali ke antrean siap PO.`)) {
          e.preventDefault();
        }
      }}
      className="inline-block"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-8 items-center rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
      >
        {pending ? "..." : "Batalkan PO"}
      </button>
      {state?.error && <p role="alert" className="mt-1 text-xs text-red-600">{state.error}</p>}
    </form>
  );
}

export function FormTautkanSupplier({ produkId, suppliers }) {
  const [state, action, pending] = useActionState(tautkanSupplierProduk, null);
  return (
    <form action={action} className="space-y-1.5">
      <input type="hidden" name="produk_id" value={produkId} />
      <div className="flex flex-col gap-1.5 sm:flex-row">
        <select
          name="supplier_id"
          aria-label="Pilih akun supplier"
          className="h-9 flex-1 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-800 focus:border-emerald-800"
        >
          <option value="">— Pilih akun supplier —</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nama_supplier}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-9 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          {pending ? "Menautkan..." : "Tautkan Supplier"}
        </button>
      </div>
      {state?.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
    </form>
  );
}
