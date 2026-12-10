import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import FormTambahAdmin from "./FormTambahAdmin";
import { kelolaAdmin } from "./actions";

export const metadata = { title: "Akun Admin — Kulakno" };

export default async function Akun() {
  const saya = await requireAdmin();
  const { data } = await supabaseAdmin().auth.admin.listUsers({ perPage: 200 });
  const admins = (data?.users ?? []).filter((u) => u.app_metadata?.role === "admin");
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Kontrol akses</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Akun Admin</h1>
      </div>
      <FormTambahAdmin />
      <ul className="max-w-xl divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {admins.map((u) => {
          const nonaktif = u.banned_until && new Date(u.banned_until) > new Date();
          return (
            <li key={u.id} className="flex flex-col gap-2.5 p-3.5 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <span className="break-all font-medium text-gray-900">{u.email}</span>
                {u.id === saya.id && <span className="ml-1.5 text-xs font-semibold text-emerald-700">(Anda)</span>}
                {nonaktif && <span className="ml-1.5 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700">nonaktif</span>}
              </div>
              {u.id !== saya.id && (
                <form action={kelolaAdmin} className="flex shrink-0 gap-2">
                  <input type="hidden" name="id" value={u.id} />
                  <button name="aksi" value={nonaktif ? "aktifkan" : "nonaktifkan"} className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50">
                    {nonaktif ? "Aktifkan" : "Nonaktifkan"}
                  </button>
                  <button name="aksi" value="hapus" className="inline-flex min-h-9 items-center rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50">
                    Hapus
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
