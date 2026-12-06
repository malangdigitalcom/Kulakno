import { supabaseAdmin } from "@/lib/supabase/admin";
import { moderasiUlasan } from "./actions";
import { Bintang } from "@/components/Ikon";

export const metadata = { title: "Moderasi Ulasan — Admin Kulakno" };

export default async function Ulasan() {
  const { data } = await supabaseAdmin().from("ulasan").select("id, nama, rating, komentar, tampil, created_at, produk:produk_id(nama)").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Moderasi Ulasan</h1>
      {(data ?? []).length === 0 && <p className="text-gray-500">Belum ada ulasan.</p>}
      <ul className="space-y-2">
        {(data ?? []).map((u) => (
          <li key={u.id} className={`rounded-xl border bg-white p-3 text-sm ${u.tampil ? "" : "opacity-60"}`}>
            <p className="font-semibold">{u.nama} · <Bintang n={u.rating} /> · <span className="font-normal text-gray-500">{u.produk?.nama ?? "(produk dihapus)"}</span> {!u.tampil && <span className="ml-1 rounded bg-gray-200 px-1 text-xs">disembunyikan</span>}</p>
            <p className="whitespace-pre-line">{u.komentar}</p>
            <form action={moderasiUlasan} className="mt-2 flex gap-2">
              <input type="hidden" name="id" value={u.id} />
              <button name="aksi" value={u.tampil ? "sembunyi" : "tampil"} className="rounded border px-2 py-1">{u.tampil ? "Sembunyikan" : "Tampilkan"}</button>
              <button name="aksi" value="hapus" className="rounded border border-red-300 px-2 py-1 text-red-700">Hapus</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
