import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { token, admin, authFetch, setSessionExpired } = useAuth();
  const location = useLocation();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setVerified(false);
      return;
    }
    authFetch('/api/admin/me')
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setVerified(true);
        } else if (res.status === 401) {
          setSessionExpired('Sesi Anda berakhir. Silakan masuk lagi.');
        }
      })
      .catch(() => {
        if (!cancelled) setVerified(true);
      });

    return () => {
      cancelled = true;
    };
  }, [token, authFetch, setSessionExpired]);

  if (!token || !admin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (admin.mustChangePassword && location.pathname !== '/admin/password') {
    return <Navigate to="/admin/password" replace />;
  }

  if (!verified) {
    return (
      <div className="min-h-screen bg-kertas flex items-center justify-center p-4">
        <div className="text-sm font-medium text-teks-redup">Memeriksa sesi admin...</div>
      </div>
    );
  }

  return <>{children}</>;
}
