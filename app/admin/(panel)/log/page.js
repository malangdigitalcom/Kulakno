import { supabaseAdmin } from "@/lib/supabase/admin";

export const metadata = { title: "Log Aktivitas — Admin Kulakno" };

// Berada di dalam layout admin => tanpa login dialihkan; query dibatasi 50 terbaru
export default async function Log() {
  const { data } = await supabaseAdmin().from("log_admin").select("id, admin_email, aksi, target, created_at").order("created_at", { ascending: false }).limit(50);
  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Log Aktivitas Admin (50 terakhir)</h1>
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm"><thead className="bg-gray-50"><tr><th className="p-2">Waktu</th><th className="p-2">Admin</th><th className="p-2">Aksi</th><th className="p-2">Target</th></tr></thead>
          <tbody>{(data ?? []).map((l) => <tr key={l.id} className="border-t"><td className="p-2">{new Date(l.created_at).toLocaleString("id-ID")}</td><td className="p-2">{l.admin_email}</td><td className="p-2">{l.aksi}</td><td className="p-2">{l.target}</td></tr>)}
            {(data ?? []).length === 0 && <tr><td colSpan={4} className="p-4 text-center text-gray-500">Belum ada aktivitas.</td></tr>}</tbody></table>
      </div>
    </div>
  );
}
