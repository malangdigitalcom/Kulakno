// US-28: skeleton menyerupai grid katalog
export default function Loading() {
  return (
    <div aria-busy="true">
      <div className="skeleton mb-4 h-8 w-64" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-60" />)}
      </div>
    </div>
  );
}
