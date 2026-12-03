import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminGuard } from './components/AdminGuard.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { DetailProdukPage } from './pages/DetailProdukPage.tsx';
import { KatalogPage } from './pages/KatalogPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { OfflinePage } from './pages/OfflinePage.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.tsx';
import { AdminPasswordPage } from './pages/admin/AdminPasswordPage.tsx';
import { AdminProdukFormPage } from './pages/admin/AdminProdukFormPage.tsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<KatalogPage />} />
          <Route path="/produk/:id" element={<DetailProdukPage />} />
          <Route path="/offline" element={<OfflinePage />} />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminDashboardPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/password"
            element={
              <AdminGuard>
                <AdminPasswordPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/produk/baru"
            element={
              <AdminGuard>
                <AdminProdukFormPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/produk/:id/ubah"
            element={
              <AdminGuard>
                <AdminProdukFormPage />
              </AdminGuard>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <OfflineIndicator />
      </BrowserRouter>
    </AuthProvider>
  );
}
