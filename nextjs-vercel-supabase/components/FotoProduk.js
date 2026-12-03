'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Package } from 'lucide-react';

export function FotoProduk({ fotoUrl, alt, sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw', className = '' }) {
  const [gagal, setGagal] = useState(false);

  if (!fotoUrl || gagal) {
    return (
      <div
        className={`relative aspect-[4/3] w-full bg-primer-100 flex flex-col items-center justify-center gap-2 text-primer-700 ${className}`}
      >
        <Package className="w-10 h-10 opacity-75" aria-hidden="true" />
        <span className="sr-only">{alt}</span>
      </div>
    );
  }

  const isLocalOrSupabase =
    fotoUrl.startsWith('/') || fotoUrl.includes('.supabase.co');

  return (
    <div className={`relative aspect-[4/3] w-full overflow-hidden bg-primer-100 ${className}`}>
      <Image
        src={fotoUrl}
        alt={alt}
        fill
        sizes={sizes}
        unoptimized={!isLocalOrSupabase}
        onError={() => setGagal(true)}
        className="object-cover"
      />
    </div>
  );
}
