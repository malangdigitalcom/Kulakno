import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import BannerForm from "./BannerForm";
import { toggleBanner, hapusBanner } from "./actions";

export const metadata = { title: "Banner — Admin Kulakno" };

export default async function Banner({ searchParams }) {
  const { edit } = await searchParams;
  const db = supabaseAdmin();
  const { data } = await db.from("banner").select("*").order("created_at", { ascending: false });
  const rows = data ?? [];
  const sedang = typeof edit === "string" && UUID_RE.test(edit) ? rows.find((b) => b.id === edit) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-emerald-700">Promosi beranda</p>
          <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Banner Gelombang PO / Promo</h1>
        </div>
        {sedang && (
          <Link href="/admin/banner" className="text-xs font-medium text-emerald-700 hover:underline">
            Batal ubah
          </Link>
        )}
      </div>
      <BannerForm key={sedang?.id ?? "baru"} awal={sedang ?? { judul: "", teks: "", gambar_url: "", tautan: "", aktif: true }} />
      <ul className="max-w-xl space-y-2.5">
        {rows.map((b) => (
          <li key={b.id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3.5 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-medium text-gray-900">
                {b.judul}{" "}
                {!b.aktif && <span className="ml-1 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700">nonaktif</span>}
              </p>
              {b.teks && <p className="mt-0.5 truncate text-xs text-gray-500">{b.teks}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <form action={toggleBanner}>
                <input type="hidden" name="id" value={b.id} />
                <input type="hidden" name="aktif" value={String(!b.aktif)} />
                <button className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50">
                  {b.aktif ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </form>
              <Link href={`/admin/banner?edit=${b.id}`} className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50">
                Ubah
              </Link>
              <form action={hapusBanner}>
                <input type="hidden" name="id" value={b.id} />
                <button className="inline-flex min-h-9 items-center rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50">
                  Hapus
                </button>
              </form>
            </div>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="rounded-xl border border-gray-200 bg-white p-5 text-center text-sm text-gray-500">Belum ada banner.</li>
        )}
      </ul>
    </div>
  );
}
