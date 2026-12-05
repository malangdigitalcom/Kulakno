import "./globals.css";
import Script from "next/script";
import AppState from "@/components/AppState";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BandingBar from "@/components/BandingBar";
import { getToko } from "@/lib/pengaturan";
import { getUmkm } from "@/lib/auth";

export const viewport = { themeColor: "#047857" };

export const metadata = {
  applicationName: "Kulakno",
  appleWebApp: { capable: true, title: "Kulakno" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
  title: "Kulakno — Kulakan Patungan UMKM",
  description: "Buying group bahan baku & kemasan UMKM dengan harga grosir patungan.",
};

const SKRIP_TEMA = `try{var t=localStorage.getItem("kulakno:tema");if(t==="gelap"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default async function RootLayout({ children }) {
  const [toko, umkm] = await Promise.all([getToko(), getUmkm()]); // US-43 + US-51
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen pb-16">
        <Script id="skrip-tema" strategy="beforeInteractive">
          {SKRIP_TEMA}
        </Script>
        <AppState>
          <Header nama={toko.nama} wa={toko.wa} umkm={umkm?.akun.nama_umkm ?? null} />
          <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
          <Footer nama={toko.nama} jamBuka={toko.jamBuka} />
          <BandingBar />
        </AppState>
      </body>
    </html>
  );
}