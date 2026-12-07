import { Lora, Open_Sans, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });
const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-open-sans" });
const sourceCode = Source_Code_Pro({ subsets: ["latin"], variable: "--font-source-code" });

export const metadata = {
  title: "Kulakno — Patungan bahan baku UMKM Malang Raya",
  description:
    "Beli bahan baku dan kemasan dalam porsi kecil dengan harga grosir. Untuk kafe, warkop, resto, dan katering di Malang Raya.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${lora.variable} ${openSans.variable} ${sourceCode.variable}`}>
      <body className="min-h-screen antialiased">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
