import ProdukCard from "@/components/ProdukCard";

export default function GridProduk({ items, kosong }) {
  if (items.length === 0) return <p className="rounded-lg border border-dashed p-8 text-center text-gray-500">{kosong}</p>;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((p) => <ProdukCard key={p.id} p={p} />)}
    </div>
  );
}
