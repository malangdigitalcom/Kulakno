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
  metadataBase: process.env.APP_URL ? new URL(process.env.APP_URL) : undefined,
  title: 'Kulakno — Beli Bahan Baku Grosir Bareng UMKM Malang',
  description:
    'Ingin modal usaha lebih murah? Beli bahan baku kafe, warkop, dan katering bareng di Malang Raya. Harga grosir mulai 1 porsi, pesan via WhatsApp.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Kulakno',
    title: 'Kulakno — Beli Bahan Baku Grosir Bareng UMKM Malang',
    description:
      'Ingin modal usaha lebih murah? Beli bahan baku kafe, warkop, dan katering bareng di Malang Raya. Harga grosir mulai 1 porsi, pesan via WhatsApp.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kulakno — Beli Bahan Baku Grosir Bareng UMKM Malang',
    description:
      'Ingin modal usaha lebih murah? Beli bahan baku kafe, warkop, dan katering bareng di Malang Raya. Harga grosir mulai 1 porsi, pesan via WhatsApp.',
  },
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
