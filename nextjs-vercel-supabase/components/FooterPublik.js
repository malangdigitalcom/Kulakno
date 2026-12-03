export function FooterPublik() {
  return (
    <footer className="border-t border-garis bg-putih mt-auto">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-teks-redup">
        <div className="space-y-1">
          <p className="font-extrabold text-primer-700 text-base">Kulakno</p>
          <p>Katalog patungan bahan baku UMKM Malang Raya · Tanpa registrasi akun pembeli</p>
        </div>
        <div className="flex flex-wrap items-center gap-5 font-medium">
          <a href="/#katalog-patungan" className="hover:text-primer-700">
            Katalog Paket
          </a>
          <a href="/#cara-pesan" className="hover:text-primer-700">
            Cara Pesan
          </a>
          <a href="/#perbandingan" className="hover:text-primer-700">
            Simulasi Hemat
          </a>
          <a href="/#faq" className="hover:text-primer-700">
            Pertanyaan
          </a>
        </div>
      </div>
    </footer>
  );
}
