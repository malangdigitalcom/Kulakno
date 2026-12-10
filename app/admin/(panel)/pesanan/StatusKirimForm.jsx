"use client";
import { useActionState } from "react";
import Link from "next/link";
import { STATUS_KIRIM_ADMIN, STATUS_KIRIM_LABEL } from "@/lib/po";
import { ubahStatusKirim } from "./actions";
import Ikon from "@/components/Ikon";

export default function StatusKirimForm({
  id,
  statusAwal = "menunggu",
  codLunas = false,
  kodeKonfirmasi = null,
  alamatLengkap = true,
}) {
  const [state, action, pending] = useActionState(ubahStatusKirim, null);

  const statusSekarang = state?.status ?? statusAwal;
  const kodeSekarang = state?.kode ?? kodeKonfirmasi;
  const sudahSelesai = codLunas || statusSekarang === "diterima";
  const sedangDikirim = !sudahSelesai && statusSekarang === "dikirim";

  if (sudahSelesai) {
    return (
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <Ikon nama="centang" className="h-3.5 w-3.5 shrink-0" />
          <span>Selesai · Diterima &amp; Lunas COD</span>
        </div>
        <div>
          <Link
            href={`/admin/pesanan/${id}/surat-jalan`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50"
          >
            <Ikon nama="printer" className="h-3.5 w-3.5" />
            <span>Arsip Surat Jalan &amp; Bon</span>
          </Link>
        </div>
      </div>
    );
  }

  if (sedangDikirim) {
    return (
      <div className="space-y-2">
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-700">
          <p className="flex items-center gap-1.5 font-semibold">
            <Ikon nama="jam" className="h-3.5 w-3.5 shrink-0" />
            <span>Dikirim · Menunggu konfirmasi &amp; pelunasan UMKM</span>
          </p>
          {kodeSekarang && (
            <p className="mt-0.5 font-mono text-[11px] text-gray-700">
              Kode Barcode: <strong>{kodeSekarang}</strong>
            </p>
          )}
        </div>

        <Link
          href={`/admin/pesanan/${id}/surat-jalan`}
          className="inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 sm:w-auto"
        >
          <Ikon nama="printer" className="h-3.5 w-3.5" />
          <span>Cetak Surat Jalan &amp; Barcode</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <form
        action={action}
        onSubmit={(e) => {
          const pilih = e.currentTarget.elements.namedItem("status_kirim")?.value;
          if (
            pilih === "dikirim" &&
            !confirm("Ubah status ke Dikirim? Setelah Dikirim, status terkunci di admin hingga UMKM scan barcode surat jalan dan melunasi COD.")
          ) {
            e.preventDefault();
          }
        }}
        className="space-y-1"
      >
        <input type="hidden" name="id" value={id} />
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            name="status_kirim"
            key={statusSekarang}
            defaultValue={statusSekarang}
            aria-label="Status pengiriman PO"
            className="min-h-8 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs focus:border-emerald-800 sm:flex-none"
          >
            {STATUS_KIRIM_ADMIN.map((s) => (
              <option key={s} value={s}>
                {STATUS_KIRIM_LABEL[s]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-8 shrink-0 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            {pending ? "..." : "Simpan"}
          </button>
        </div>
        {state?.error && <p role="alert" className="text-[11px] text-red-600">{state.error}</p>}
      </form>

      {!alamatLengkap && (
        <p className="text-[11px] text-red-600">Alamat UMKM belum dilengkapi.</p>
      )}

      <p className="text-[11px] text-gray-500">
        SOP: Ubah status ke <strong>Dikirim</strong> untuk menerbitkan barcode Surat Jalan &amp; Bon Sisa.
      </p>
    </div>
  );
}
