import Foto from "@/components/Foto";
import { getBannerAktif } from "@/lib/data-lanjut";
import { fotoAman } from "@/lib/format";

// US-42: hanya banner aktif; tautan hanya http(s) atau path internal
const tautanAman = (t) => (/^(https?:\/\/|\/(?!\/))/i.test(t || "") ? t : null);

export default async function BannerBeranda() {
  const banner = await getBannerAktif();
  if (banner.length === 0) return null;
  return (
    <div className="mb-5 space-y-3">
      {banner.map((b) => {
        const href = tautanAman(b.tautan);
        const isi = (
          <div className="flex items-center gap-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
            {/* K-01: alamat Supabase Storage diganti /foto/... sebelum dikirim ke browser */}
            {b.gambar_url && <Foto src={fotoAman(b.gambar_url)} alt={b.judul} className="h-16 w-16 shrink-0 rounded-lg" />}
            <div><p className="font-bold text-amber-900">{b.judul}</p>{b.teks && <p className="text-sm text-amber-800">{b.teks}</p>}</div>
          </div>
        );
        return href ? <a key={b.id} href={href} className="block">{isi}</a> : <div key={b.id}>{isi}</div>;
      })}
    </div>
  );
}