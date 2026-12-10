import { geserUrutanSupplier } from "./actions";
import Ikon from "@/components/Ikon";

export default function GeserUrutan({ id }) {
  return (
    <form action={geserUrutanSupplier} className="inline-flex gap-1">
      <input type="hidden" name="id" value={id} />
      <button
        name="arah"
        value="naik"
        aria-label="Naikkan urutan"
        title="Naikkan urutan"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50"
      >
        <Ikon nama="atas" className="h-3.5 w-3.5" />
      </button>
      <button
        name="arah"
        value="turun"
        aria-label="Turunkan urutan"
        title="Turunkan urutan"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50"
      >
        <Ikon nama="bawah" className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
