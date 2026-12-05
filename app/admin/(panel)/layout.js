import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { MENU } from "@/lib/admin-menu";
import { keluar } from "../login/actions";

export const dynamic = "force-dynamic";

// US-06 / K-02: pemeriksaan sesi di server SEBELUM halaman admin dirender
export default async function PanelAdmin({ children }) {
  const admin = await requireAdmin();
  return (
    <div>
      <nav className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-white p-3 text-sm">
        <span className="font-bold text-emerald-700">Panel Admin</span>
        {MENU.map((m) => <Link key={m.href} href={m.href} className="hover:underline">{m.label}</Link>)}
        <span className="ml-auto text-gray-500">{admin.email}</span>
        <form action={keluar}><button className="rounded border px-3 py-1 hover:bg-gray-50">Keluar</button></form>
      </nav>
      {children}
    </div>
  );
}
