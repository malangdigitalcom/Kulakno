import Link from "next/link";
import Button from "./Button";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-cream/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-heading text-2xl font-bold text-ink">
          Kulakno
        </Link>
        <div className="flex items-center gap-1">
          <Button href="/#katalog" varian="hantu" ukuran="kecil">Katalog</Button>
          <Button href="/#simulasi" varian="hantu" ukuran="kecil">Hitung hemat</Button>
          <Button href="/umkm/login" varian="garis" ukuran="kecil">Masuk UMKM</Button>
        </div>
      </nav>
    </header>
  );
}
