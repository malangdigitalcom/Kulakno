/* eslint-disable @next/next/no-img-element */
import Ikon from "@/components/Ikon";
// Foto produk dengan fallback ikon bila URL kosong/rusak (US-01)
export default function Foto({ src, alt, className = "" }) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-emerald-50 ${className}`} aria-label={alt}>
        <Ikon nama="paket" className="h-10 w-10 text-emerald-700/50" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}
