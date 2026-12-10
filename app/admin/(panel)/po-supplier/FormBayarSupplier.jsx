"use client";
import { useActionState } from "react";
import { METODE_SUPPLIER } from "@/lib/po";
import { buatDanBayarPoSupplier, tautkanSupplierProduk } from "./actions";

export function FormBuatBayarPo({ produkId, namaProduk }) {
  const [state, action, pending] = useActionState(buatDanBayarPoSupplier, null);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Bayar penuh PO "${namaProduk}" ke supplier (simulasi)?`)) {
          e.preventDefault();
        }
      }}
      className="space-y-1"
    >
      <input type="hidden" name="produk_id" value={produkId} />
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <select
          name="metode"
          aria-label="Metode bayar ke supplier"
          defaultValue={METODE_SUPPLIER[0].id}
          className="h-8 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-2 text-xs text-gray-800 focus:border-emerald-800"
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
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
        >
          {pending ? "Memproses..." : "Bayar Lunas"}
        </button>
      </div>
      {state?.error && <p role="alert" className="text-[11px] text-red-600">{state.error}</p>}
    </form>
  );
}

export function FormTautkanSupplier({ produkId, suppliers }) {
  const [state, action, pending] = useActionState(tautkanSupplierProduk, null);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="produk_id" value={produkId} />
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <select
          name="supplier_id"
          aria-label="Pilih akun supplier"
          className="h-8 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-2 text-xs text-gray-800 focus:border-emerald-800"
        >
          <option value="">— Tautkan akun supplier —</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nama_supplier}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          {pending ? "..." : "Tautkan"}
        </button>
      </div>
      {state?.error && <p role="alert" className="text-[11px] text-red-600">{state.error}</p>}
    </form>
  );
}
