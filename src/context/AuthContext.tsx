import React, { createContext, useCallback, useContext, useState } from 'react';

export interface AdminUser {
  id?: number;
  email: string;
  mustChangePassword: boolean;
}

interface AuthContextValue {
  token: string | null;
  admin: AdminUser | null;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  setSessionExpired: (msg?: string) => void;
  login: (email: string, password: string) => Promise<{ ok: true; mustChangePassword: boolean } | { ok: false; error: string }>;
  setupFirstAdmin: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  markPasswordChanged: () => void;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Keep admin token strictly in React memory (never localStorage or sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  const setSessionExpired = useCallback((msg = 'Sesi Anda berakhir. Silakan masuk lagi.') => {
    setToken(null);
    setAdmin(null);
    setSessionExpiredMessage(msg);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        email?: string;
        mustChangePassword?: boolean;
        error?: string;
      };
      if (!res.ok || !data.token || !data.email) {
        return {
          ok: false as const,
          error: data.error || 'Email atau password tidak sesuai.',
        };
      }
      setSessionExpiredMessage(null);
      setToken(data.token);
      setAdmin({
        email: data.email,
        mustChangePassword: Boolean(data.mustChangePassword),
      });
      return { ok: true as const, mustChangePassword: Boolean(data.mustChangePassword) };
    } catch {
      return {
        ok: false as const,
        error: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.',
      };
    }
  }, []);

  const setupFirstAdmin = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        email?: string;
        mustChangePassword?: boolean;
        error?: string;
      };
      if (!res.ok || !data.token || !data.email) {
        return {
          ok: false as const,
          error: data.error || 'Gagal membuat akun admin.',
        };
      }
      setSessionExpiredMessage(null);
      setToken(data.token);
      setAdmin({
        email: data.email,
        mustChangePassword: Boolean(data.mustChangePassword),
      });
      return { ok: true as const };
    } catch {
      return {
        ok: false as const,
        error: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.',
      };
    }
  }, []);

  const logout = useCallback(async () => {
    const currentToken = token;
    setToken(null);
    setAdmin(null);
    setSessionExpiredMessage(null);
    if (currentToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${currentToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
  }, [token]);

  const markPasswordChanged = useCallback(() => {
    setAdmin((prev) => (prev ? { ...prev, mustChangePassword: false } : prev));
  }, []);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(input, { ...init, headers });
      if (res.status === 401) {
        setSessionExpired('Sesi Anda berakhir. Silakan masuk lagi.');
      }
      return res;
    },
    [token, setSessionExpired]
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        sessionExpiredMessage,
        clearSessionExpiredMessage,
        setSessionExpired,
        login,
        setupFirstAdmin,
        logout,
        markPasswordChanged,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  }
  return ctx;
}
