import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 inline-flex items-center gap-2.5 rounded-[10px] bg-waspada-100 border border-waspada-700/30 px-4 py-2.5 text-sm font-medium text-waspada-700"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Koneksi terputus. Harga dan sisa kuota membutuhkan internet.</span>
    </div>
  );
}
