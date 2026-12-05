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
  const sedang = typeof edit === "string" && UUID_RE.test(edit) ? (data ?? []).find((b) => b.id === edit) : null;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Banner Gelombang PO / Promo</h1>
      <BannerForm key={sedang?.id ?? "baru"} awal={sedang ?? { judul: "", teks: "", gambar_url: "", tautan: "", aktif: true }} />
      <ul className="space-y-2">
        {(data ?? []).map((b) => (
          <li key={b.id} className="flex flex-wrap items-center gap-2 rounded-xl border bg-white p-3 text-sm">
            <span className="mr-auto font-medium">{b.judul} {!b.aktif && <span className="rounded bg-gray-200 px-1 text-xs">nonaktif</span>}</span>
            <form action={toggleBanner}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="aktif" value={String(!b.aktif)} /><button className="rounded border px-2 py-1">{b.aktif ? "Nonaktifkan" : "Aktifkan"}</button></form>
            <Link href={`/admin/banner?edit=${b.id}`} className="rounded border px-2 py-1">Ubah</Link>
            <form action={hapusBanner}><input type="hidden" name="id" value={b.id} /><button className="rounded border border-red-300 px-2 py-1 text-red-700">Hapus</button></form>
          </li>
        ))}
      </ul>
    </div>
  );
}
