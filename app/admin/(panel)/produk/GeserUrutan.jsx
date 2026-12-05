import { geserUrutan } from "./actions";

export default function GeserUrutan({ id }) {
  return (
    <form action={geserUrutan} className="flex gap-1">
      <input type="hidden" name="id" value={id} />
      <button name="arah" value="naik" aria-label="Naikkan urutan" className="rounded border px-2 py-1">↑</button>
      <button name="arah" value="turun" aria-label="Turunkan urutan" className="rounded border px-2 py-1">↓</button>
    </form>
  );
}
