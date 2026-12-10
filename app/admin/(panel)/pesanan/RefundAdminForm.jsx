"use client";
import { useActionState } from "react";
import Link from "next/link";
import { konfirmasiRefund } from "./actions";
import Ikon from "@/components/Ikon";

export default function RefundAdminForm({ id, refundLunas = false, refundCatatan = "" }) {
  const [state, action, pending] = useActionState(konfirmasiRefund, null);
  const sudahRefund = refundLunas || Boolean(state?.lunas);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
          {sudahRefund ? "Refund DP Selesai" : "Kuota Gagal · Perlu Refund"}
        </span>
      </div>

      {!sudahRefund ? (
        <form action={action} className="space-y-1.5">
          <input type="hidden" name="id" value={id} />
          <input
            name="catatan"
            placeholder="Catatan refund (mis. Transfer BCA)"
            aria-label="Catatan pengembalian DP"
            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs focus:border-emerald-800"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-8 w-full items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
          >
            <Ikon nama="centang" className="h-3.5 w-3.5" />
            <span>{pending ? "Memproses..." : "Tandai Refund Selesai"}</span>
          </button>
          {state?.error && <p role="alert" className="text-[11px] text-red-600">{state.error}</p>}
        </form>
      ) : (
        (state?.catatan || refundCatatan) && (
          <p className="text-[11px] text-gray-600">Catatan: {state?.catatan || refundCatatan}</p>
        )
      )}

      <Link
        href={`/admin/pesanan/${id}/refund`}
        className="inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50 sm:w-auto"
      >
        <Ikon nama="printer" className="h-3.5 w-3.5" />
        <span>Dokumen Refund DP</span>
      </Link>
    </div>
  );
}
