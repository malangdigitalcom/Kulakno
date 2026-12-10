import { toggleAktif } from "./actions";

export default function ToggleAktif({ id, aktif }) {
  return (
    <form action={toggleAktif}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="aktif" value={String(!aktif)} />
      <button
        type="submit"
        aria-label={aktif ? "Nonaktifkan produk" : "Aktifkan produk"}
        className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
          aktif
            ? "border-emerald-600 bg-emerald-50 text-emerald-700 hover:bg-white"
            : "border-gray-200 bg-gray-50 text-gray-500 hover:bg-white"
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${aktif ? "bg-emerald-600" : "bg-gray-400"}`} aria-hidden="true" />
        {aktif ? "Aktif" : "Nonaktif"}
      </button>
    </form>
  );
}
