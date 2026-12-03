export default function LoadingDetailProduk() {
  return (
    <div className="min-h-screen bg-kertas">
      <header className="sticky top-0 z-30 bg-putih/95 border-b border-garis h-16">
        <div className="max-w-[1120px] mx-auto px-4 md:px-6 h-full flex items-center justify-between">
          <div className="h-6 w-24 bg-jejak rounded animate-pulse" />
          <div className="h-10 w-28 bg-jejak rounded-[10px] animate-pulse" />
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-4 md:px-6 py-6 space-y-6">
        <div className="h-8 w-40 bg-jejak rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/3] w-full bg-jejak rounded-[12px]" />
            <div className="bg-putih border border-garis rounded-[12px] p-5 space-y-3">
              <div className="h-5 w-40 bg-jejak rounded" />
              <div className="h-4 w-full bg-jejak rounded" />
              <div className="h-4 w-5/6 bg-jejak rounded" />
            </div>
          </div>
          <div className="lg:col-span-5 bg-putih border border-garis rounded-[12px] p-5 space-y-4 h-fit">
            <div className="h-6 w-3/4 bg-jejak rounded" />
            <div className="h-8 w-1/2 bg-jejak rounded" />
            <div className="h-4 w-full bg-jejak rounded" />
            <div className="h-12 w-full bg-jejak rounded" />
          </div>
        </div>
      </main>
    </div>
  );
}
