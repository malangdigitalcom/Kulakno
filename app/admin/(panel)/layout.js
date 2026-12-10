import { requireAdmin } from "@/lib/auth";
import AdminShell from "./AdminShell";

export const dynamic = "force-dynamic";

// US-06 / K-02: pemeriksaan sesi di server SEBELUM halaman admin dirender
export default async function PanelAdmin({ children }) {
  const admin = await requireAdmin();
  return <AdminShell email={admin.email}>{children}</AdminShell>;
}
