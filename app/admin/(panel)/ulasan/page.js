import { supabaseAdmin } from "@/lib/supabase/admin";
import { moderasiUlasan } from "./actions";
import { Bintang } from "@/components/Ikon";

export const metadata = { title: "Moderasi Ulasan — Admin Kulakno" };

export default async function Ulasan() {
  const { data } = await supabaseAdmin()
    .from("ulasan")
    .select("id, nama, rating, komentar, tampil, created_at, produk:produk_id(nama)")
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = data ?? [];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Kepercayaan pembeli</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Moderasi Ulasan</h1>
      </div>
      {rows.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          Belum ada ulasan.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((u) => (
            <li key={u.id} className={`space-y-2 rounded-xl border border-gray-200 bg-white p-4 text-sm ${u.tampil ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-900">{u.nama}</span>
                  <Bintang n={u.rating} />
                  {!u.tampil && (
                    <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700">disembunyikan</span>
                  )}
                </div>
                <span className="text-xs text-gray-500">{u.produk?.nama ?? "(produk dihapus)"}</span>
              </div>
              <p className="whitespace-pre-line text-gray-700">{u.komentar}</p>
              <form action={moderasiUlasan} className="flex flex-wrap gap-2 pt-1">
                <input type="hidden" name="id" value={u.id} />
                <button
                  name="aksi"
                  value={u.tampil ? "sembunyi" : "tampil"}
                  className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50"
                >
                  {u.tampil ? "Sembunyikan" : "Tampilkan"}
                </button>
                <button
                  name="aksi"
                  value="hapus"
                  className="inline-flex min-h-9 items-center rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50"
                >
                  Hapus
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
