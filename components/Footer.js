export default function Footer() {
  return (
    <footer className="border-t border-line bg-sand">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted">
        <p className="font-heading text-lg font-semibold text-ink">Kulakno</p>
        <p className="mt-1 max-w-md">
          Patungan bahan baku dan kemasan untuk UMKM Malang Raya. Beli sedikit, harga tetap grosir.
        </p>
        <p className="mt-6 text-xs">© {new Date().getFullYear()} Kulakno. Malang, Jawa Timur.</p>
      </div>
    </footer>
  );
}
