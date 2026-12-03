export default function LoadingKatalog() {
  return (
    <div className="min-h-screen bg-kertas">
      <header className="sticky top-0 z-30 bg-putih/95 border-b border-garis h-16">
        <div className="max-w-[1120px] mx-auto px-4 md:px-6 h-full flex items-center justify-between">
          <div className="h-6 w-24 bg-jejak rounded animate-pulse" />
          <div className="h-10 w-28 bg-jejak rounded-[10px] animate-pulse" />
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 md:py-12 space-y-8">
        <div className="bg-putih border border-garis rounded-[12px] p-6 md:p-10 space-y-4 animate-pulse">
          <div className="h-4 w-48 bg-jejak rounded" />
          <div className="h-10 w-3/4 bg-jejak rounded" />
          <div className="h-5 w-2/3 bg-jejak rounded" />
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-44 bg-jejak rounded-[10px]" />
            <div className="h-12 w-36 bg-jejak rounded-[10px]" />
          </div>
        </div>

        <div
          aria-label="Memuat paket patungan"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-putih border border-garis rounded-[12px] overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-jejak" />
              <div className="p-4 space-y-3">
                <div className="flex justify-between">
                  <div className="h-4 w-20 bg-jejak rounded" />
                  <div className="h-5 w-16 bg-jejak rounded-full" />
                </div>
                <div className="h-5 w-4/5 bg-jejak rounded" />
                <div className="h-4 w-1/2 bg-jejak rounded" />
                <div className="h-7 w-1/3 bg-jejak rounded" />
                <div className="h-2.5 w-full bg-jejak rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
