/* eslint-disable @next/next/no-img-element */
// Foto produk dengan fallback ikon bila URL kosong/rusak (US-01)
export default function Foto({ src, alt, className = "" }) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-emerald-50 text-4xl ${className}`} aria-label={alt}>
        📦
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}
