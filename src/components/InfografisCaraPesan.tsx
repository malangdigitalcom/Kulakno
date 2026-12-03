import { ArrowDown, ArrowRight } from 'lucide-react';

interface StepItem {
  number: string;
  title: string;
  description: string;
  highlight: string;
  illustration: 'paket' | 'kalkulator' | 'whatsapp' | 'kirim';
}

const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Pilih Paket & Cek Kuota',
    description:
      'Buka katalog dan pilih bahan baku yang usaha Anda butuhkan. Pantau bar kuota untuk melihat sisa porsi dan batas tanggal PO.',
    highlight: 'Mulai dari 1 porsi',
    illustration: 'paket',
  },
  {
    number: '02',
    title: 'Hitung Total & Selisih Hemat',
    description:
      'Atur jumlah porsi di halaman produk. Sistem langsung menghitung total belanja grosir sekaligus nominal penghematan dibanding harga eceran.',
    highlight: 'Harga transparan',
    illustration: 'kalkulator',
  },
  {
    number: '03',
    title: 'Kirim Pesanan ke WhatsApp',
    description:
      'Ketuk tombol Pesan via WhatsApp. Kode produk, satuan, jumlah porsi, dan estimasi tagihan langsung terisi rapi siap kirim.',
    highlight: 'Tanpa daftar akun',
    illustration: 'whatsapp',
  },
  {
    number: '04',
    title: 'Konfirmasi & Terima Barang',
    description:
      'Setelah pembayaran terverifikasi dan kuota batch terpenuhi, barang langsung disiapkan untuk diambil atau dikirim ke lokasi usaha Anda.',
    highlight: 'Stok segar terjaga',
    illustration: 'kirim',
  },
];

function StepGraphic({ type }: { type: StepItem['illustration'] }) {
  if (type === 'paket') {
    return (
      <svg viewBox="0 0 120 76" className="w-full h-18" aria-hidden="true">
        <rect x="6" y="8" width="108" height="60" rx="10" fill="#E3ECF5" />
        <rect x="18" y="18" width="44" height="40" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <rect x="24" y="25" width="32" height="6" rx="3" fill="#103E68" />
        <rect x="24" y="36" width="22" height="4" rx="2" fill="#CBD5E1" />
        <rect x="24" y="45" width="32" height="6" rx="3" fill="#E2E8F0" />
        <rect x="24" y="45" width="24" height="6" rx="3" fill="#9B7855" />
        <circle cx="86" cy="38" r="16" fill="#103E68" />
        <path d="M79 38l5 5 10-10" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    );
  }
  if (type === 'kalkulator') {
    return (
      <svg viewBox="0 0 120 76" className="w-full h-18" aria-hidden="true">
        <rect x="6" y="8" width="108" height="60" rx="10" fill="#F6EEE4" />
        <rect x="20" y="16" width="80" height="44" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <rect x="28" y="24" width="20" height="16" rx="4" fill="#E3ECF5" />
        <path d="M34 32h8" stroke="#103E68" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="52" y="24" width="16" height="16" rx="4" fill="#F4F7FA" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M60 28v8" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" opacity="0" />
        <circle cx="60" cy="32" r="2.5" fill="#103E68" />
        <rect x="72" y="24" width="20" height="16" rx="4" fill="#103E68" />
        <path d="M78 32h8M82 28v8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="28" y="46" width="64" height="7" rx="3.5" fill="#F6EEE4" />
        <rect x="32" y="48" width="34" height="3" rx="1.5" fill="#7A5A3A" />
      </svg>
    );
  }
  if (type === 'whatsapp') {
    return (
      <svg viewBox="0 0 120 76" className="w-full h-18" aria-hidden="true">
        <rect x="6" y="8" width="108" height="60" rx="10" fill="#E3ECF5" />
        <rect x="20" y="16" width="80" height="44" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <rect x="28" y="23" width="38" height="5" rx="2.5" fill="#103E68" />
        <rect x="28" y="32" width="56" height="4" rx="2" fill="#CBD5E1" />
        <rect x="28" y="39" width="44" height="4" rx="2" fill="#CBD5E1" />
        <rect x="28" y="47" width="64" height="8" rx="4" fill="#103E68" />
        <path d="M82 51l6-3-2 6" fill="#9B7855" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 76" className="w-full h-18" aria-hidden="true">
      <rect x="6" y="8" width="108" height="60" rx="10" fill="#E4F4EC" />
      <rect x="22" y="22" width="46" height="32" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <path d="M22 33h46M45 22v32" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="68" y="30" width="24" height="24" rx="5" fill="#103E68" />
      <circle cx="34" cy="56" r="5" fill="#1E293B" />
      <circle cx="80" cy="56" r="5" fill="#1E293B" />
      <circle cx="90" cy="22" r="9" fill="#1F7A4D" />
      <path d="M86 22l3 3 5-5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function InfografisCaraPesan() {
  return (
    <section
      id="cara-pesan"
      className="bg-putih border-y border-garis scroll-mt-20"
    >
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-12 md:py-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold text-perunggu-800">
              Alur Pemesanan 4 Langkah
            </p>
            <h2 className="text-[24px] md:text-[30px] leading-tight font-extrabold text-primer-900 text-balance">
              Dari pilih paket hingga bahan baku tiba di dapur Anda
            </h2>
          </div>
          <p className="text-sm text-teks-redup max-w-md leading-relaxed">
            Tanpa registrasi rumit atau biaya langganan. Cukup ikuti empat langkah ringkas di bawah ini setiap kali stok menipis.
          </p>
        </div>

        {/* Visual Step-by-Step Infographic Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative">
          {STEPS.map((step, index) => {
            const isLast = index === STEPS.length - 1;
            return (
              <div key={step.number} className="relative flex flex-col">
                <article className="flex-1 bg-kertas border border-garis rounded-[12px] p-4 flex flex-col gap-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] bg-primer-700 text-putih text-sm font-extrabold tabular-nums">
                      {step.number}
                    </span>
                    <span className="text-xs font-bold text-perunggu-800">
                      {step.highlight}
                    </span>
                  </div>

                  <div className="rounded-[10px] overflow-hidden bg-putih border border-garis/70 p-1.5">
                    <StepGraphic type={step.illustration} />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-primer-900 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm text-teks-redup leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </article>

                {/* Mobile vertical connector */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="flex md:hidden justify-center py-1.5 text-primer-700"
                  >
                    <ArrowDown className="w-5 h-5" />
                  </div>
                )}

                {/* Desktop horizontal connector badge between cards */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:flex items-center justify-center w-7 h-7 rounded-full bg-putih border border-garis text-primer-700 absolute -right-5.5 top-1/2 -translate-y-1/2 z-10"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-[12px] bg-primer-100/70 border border-primer-700/15 px-5 py-4">
          <div className="space-y-0.5">
            <p className="text-sm font-extrabold text-primer-900">
              Punya kebutuhan rutin tiap minggu untuk kedai atau katering?
            </p>
            <p className="text-sm text-teks-redup">
              Pilih paket yang sedang dibuka sekarang dan kunci harga grosir sebelum kuota penuh.
            </p>
          </div>
          <a
            href="#katalog-patungan"
            className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors"
          >
            Pilih Paket Sekarang
          </a>
        </div>
      </div>
    </section>
  );
}
