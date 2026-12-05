import { toggleAktif } from "./actions";

export default function ToggleAktif({ id, aktif }) {
  return (
    <form action={toggleAktif}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="aktif" value={String(!aktif)} />
      <button className={`rounded border px-2 py-1 ${aktif ? "border-emerald-500 text-emerald-700" : "text-gray-500"}`}>{aktif ? "Aktif" : "Nonaktif"}</button>
    </form>
  );
}
