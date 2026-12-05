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
      <h1 className="text-xl font-bold">Akun Admin</h1>
      <FormTambahAdmin />
      <ul className="max-w-xl divide-y rounded-xl border bg-white">
        {admins.map((u) => {
          const nonaktif = u.banned_until && new Date(u.banned_until) > new Date();
          return (
            <li key={u.id} className="flex flex-wrap items-center gap-2 p-3 text-sm">
              <span className="mr-auto">{u.email} {u.id === saya.id && <b>(Anda)</b>} {nonaktif && <span className="rounded bg-gray-200 px-1 text-xs">nonaktif</span>}</span>
              {u.id !== saya.id && (
                <form action={kelolaAdmin} className="flex gap-2" >
                  <input type="hidden" name="id" value={u.id} />
                  <button name="aksi" value={nonaktif ? "aktifkan" : "nonaktifkan"} className="rounded border px-2 py-1">{nonaktif ? "Aktifkan" : "Nonaktifkan"}</button>
                  <button name="aksi" value="hapus" className="rounded border border-red-300 px-2 py-1 text-red-700">Hapus</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
