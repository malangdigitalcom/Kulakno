import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { RegistrasiSW } from '../components/RegistrasiSW';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata = {
  title: 'Kulakno — Patungan Bahan Baku UMKM Malang Raya',
  description:
    'Katalog patungan bahan baku grosir untuk kafe, warkop, restoran, dan katering UMKM di Malang Raya. Cek kuota, hitung hemat, dan pesan lewat WhatsApp.',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport = {
  themeColor: '#103E68',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="bg-kertas text-teks antialiased">
        <RegistrasiSW />
        {children}
      </body>
    </html>
  );
}
