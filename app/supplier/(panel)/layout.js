import { requireSupplier } from "@/lib/auth";
import SupplierShell from "./SupplierShell";

export const dynamic = "force-dynamic";

export default async function PanelSupplier({ children }) {
  const { akun } = await requireSupplier();
  return (
    <SupplierShell
      namaSupplier={akun.nama_supplier}
      email={akun.email}
      terverifikasi={Boolean(akun.terverifikasi)}
    >
      {children}
    </SupplierShell>
  );
}
