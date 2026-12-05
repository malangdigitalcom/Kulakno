import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import HapusProduk from "./produk/HapusProduk";
import ToggleAktif from "./produk/ToggleAktif";
import GeserUrutan from "./produk/GeserUrutan";

export const metadata = { title: "Admin — Kulakno" };
const PER = 10;

export default async function AdminProduk({ searchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.replace(/[%,()*\\]/g, " ").trim().slice(0, 60) : "";
  const hal = Math.max(1, parseInt(sp.halaman, 10) || 1);
  const db = supabaseAdmin();

  // US-30: ringkasan dihitung langsung dari database
  const [{ data: semua }, { data: kategori }] = await Promise.all([db.from("produk").select("kategori_id, aktif, sisa_slot"), db.from("kategori").select("id, nama").order("nama")]);
  const total = semua?.length ?? 0;
  const aktifN = (semua ?? []).filter((p) => p.aktif).length;
  const sisaSlot = (semua ?? []).filter((p) => p.aktif).reduce((s, p) => s + p.sisa_slot, 0);
  const perKat = (kategori ?? []).map((k) => ({ nama: k.nama, n: (semua ?? []).filter((p) => p.kategori_id === k.id).length }));
  const tanpa = (semua ?? []).filter((p) => !p.kategori_id).length;

  // US-41: 5 produk dengan klik terbanyak dari tabel klik_wa
  const { data: topKlik } = await db.rpc("top_produk_klik", { n: 5 });

  // US-33: pencarian + paginasi di query database; keyword & halaman di URL
  let query = db.from("produk").select("id, nama, harga, sisa_slot, slot_total, aktif, supplier, kategori:kategori_id(nama)", { count: "exact" });
  if (q) query = query.ilike("nama", `%${q}%`);
  const dari = (hal - 1) * PER;
  const { data: items, count } = await query.order("urutan").order("created_at", { ascending: false }).range(dari, dari + PER - 1);
  const totalHal = Math.max(1, Math.ceil((count || 0) / PER));
  const link = (n) => `/admin?${new URLSearchParams({ ...(q ? { q } : {}), ...(n > 1 ? { halaman: n } : {}) })}`;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Total produk", total], ["Produk aktif", aktifN], ["Total sisa slot", sisaSlot], ["Tanpa kategori", tanpa]].map(([l, v]) => (
          <div key={l} className="rounded-xl border bg-white p-3"><p className="text-xs text-gray-500">{l}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="rounded-xl border bg-white p-3 text-sm"><b>Per kategori:</b> {perKat.map((k) => `${k.nama} (${k.n})`).join(" · ") || "-"}</div>

      <div className="rounded-xl border bg-white p-3 text-sm">
        <b>Paling diminati (klik chat WhatsApp):</b>
        {(topKlik ?? []).length === 0 ? <span className="ml-1 text-gray-500">Belum ada data klik.</span> : (
          <ol className="mt-1 list-decimal pl-5">{topKlik.map((t) => <li key={t.produk_id}>{t.nama} — {t.jumlah} klik</li>)}</ol>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-bold">Produk Kulakan</h1>
        <Link href="/admin/impor" className="rounded-lg border px-4 py-2 text-sm">⬆ Impor CSV produk</Link>
        <Link href="/admin/produk/baru" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">+ Tambah Produk</Link>
      </div>
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Cari nama produk..." className="flex-1 rounded-lg border px-3 py-2" /><button className="rounded-lg border px-4 py-2">Cari</button></form>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600"><tr><th className="p-3">Nama</th><th className="p-3">Kategori</th><th className="p-3">Harga/slot</th><th className="p-3">Slot</th><th className="p-3">Supplier</th><th className="p-3">Status</th><th className="p-3">Urutan</th><th className="p-3">Aksi</th></tr></thead>
          <tbody>
            {(items ?? []).map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3 font-medium">{p.nama}</td><td className="p-3">{p.kategori?.nama ?? "-"}</td><td className="p-3">{rupiah(p.harga)}</td>
                <td className="p-3">{p.sisa_slot}/{p.slot_total}</td><td className="p-3">{p.supplier || "-"}</td>
                <td className="p-3"><ToggleAktif id={p.id} aktif={p.aktif} /></td>
                <td className="p-3"><GeserUrutan id={p.id} /></td>
                <td className="flex gap-2 p-3"><Link href={`/admin/produk/${p.id}/ubah`} className="rounded border px-2 py-1">Ubah</Link><Link href={`/admin/produk/${p.id}/varian`} className="rounded border px-2 py-1">Varian</Link><HapusProduk id={p.id} nama={p.nama} /></td>
              </tr>
            ))}
            {(items ?? []).length === 0 && <tr><td colSpan={8} className="p-6 text-center text-gray-500">{q ? "Tidak ada produk yang cocok." : "Belum ada produk."}</td></tr>}
          </tbody>
        </table>
      </div>
      {totalHal > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          {hal > 1 ? <Link href={link(hal - 1)} className="rounded border px-3 py-1">← Sebelumnya</Link> : <span className="opacity-40">← Sebelumnya</span>}
          <span>Halaman {Math.min(hal, totalHal)} / {totalHal}</span>
          {hal < totalHal ? <Link href={link(hal + 1)} className="rounded border px-3 py-1">Berikutnya →</Link> : <span className="opacity-40">Berikutnya →</span>}
        </div>
      )}
    </div>
  );
}
