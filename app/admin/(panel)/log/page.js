import { supabaseAdmin } from "@/lib/supabase/admin";

export const metadata = { title: "Log Aktivitas — Admin Kulakno" };

// Berada di dalam layout admin => tanpa login dialihkan; query dibatasi 50 terbaru
export default async function Log() {
  const { data } = await supabaseAdmin()
    .from("log_admin")
    .select("id, admin_email, aksi, target, created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  const rows = data ?? [];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Jejak audit</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Log Aktivitas Admin</h1>
        <p className="mt-1 text-sm text-gray-600">Menampilkan 50 aktivitas terbaru.</p>
      </div>

      {/* Tampilan kartu untuk mobile */}
      <div className="space-y-2.5 md:hidden">
        {rows.map((l) => (
          <div key={l.id} className="space-y-1.5 rounded-xl border border-gray-200 bg-white p-3.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                {l.aksi}
              </span>
              <span className="font-mono text-xs text-gray-500">
                {new Date(l.created_at).toLocaleString("id-ID")}
              </span>
            </div>
            <p className="font-medium text-gray-900 break-words">{l.target}</p>
            <p className="break-all text-xs text-gray-500">{l.admin_email}</p>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            Belum ada aktivitas.
          </div>
        )}
      </div>

      {/* Tampilan tabel untuk tablet/desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-3 py-3">Admin</th>
              <th className="px-3 py-3">Aksi</th>
              <th className="px-4 py-3">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rows.map((l) => (
              <tr key={l.id} className="transition-colors hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600">
                  {new Date(l.created_at).toLocaleString("id-ID")}
                </td>
                <td className="px-3 py-3 text-gray-800">{l.admin_email}</td>
                <td className="px-3 py-3">
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    {l.aksi}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-900">{l.target}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-gray-500">Belum ada aktivitas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
