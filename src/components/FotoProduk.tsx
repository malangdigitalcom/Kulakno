import { useState } from 'react';
import { Package } from 'lucide-react';

interface FotoProdukProps {
  fotoUrl: string | null;
  alt: string;
  className?: string;
}

export function FotoProduk({ fotoUrl, alt, className = '' }: FotoProdukProps) {
  const [gagal, setGagal] = useState(false);

  if (!fotoUrl || gagal) {
    return (
      <div
        className={`aspect-[4/3] w-full bg-primer-100 flex flex-col items-center justify-center gap-2 text-primer-700 ${className}`}
        aria-label={alt}
      >
        <Package className="w-10 h-10 opacity-75" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={`aspect-[4/3] w-full bg-primer-100 overflow-hidden ${className}`}>
      <img
        src={fotoUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setGagal(true)}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    </div>
  );
}
