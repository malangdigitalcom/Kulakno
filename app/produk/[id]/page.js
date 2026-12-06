import Link from "next/link";
import { notFound } from "next/navigation";
import Galeri from "@/components/Galeri";
import OrderPanel from "@/components/OrderPanel";
import FavoritButton from "@/components/FavoritButton";
import ShareButton from "@/components/ShareButton";
import GridProduk from "@/components/GridProduk";
import CatatDilihat from "@/components/CatatDilihat";
import FormUlasan from "@/components/FormUlasan";
import TanyaAI from "@/components/TanyaAI";
import { getProduk, getProdukTerkait } from "@/lib/data";
import { getUlasan, getVarian } from "@/lib/data-lanjut";
import { getToko } from "@/lib/pengaturan";
import { rupiah } from "@/lib/format";
import Ikon, { Bintang } from "@/components/Ikon";

export const dynamic = "force-dynamic";

// K-01: foto produk dilayani lewat /foto/... (rewrites). Pratinjau WhatsApp/media sosial butuh alamat absolut.
function gambarOg(fotoUrl) {
  if (!fotoUrl) return [];
  if (!fotoUrl.startsWith("/")) return [{ url: fotoUrl }];
  const situs = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  return situs ? [{ url: `${situs}${fotoUrl}` }] : [];
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = await getProduk(id);
  if (!p) return { title: "Produk tidak ditemukan — Kulakno" };
  const deskripsi = (p.deskripsi || `Kulakan patungan ${p.nama} — ${rupiah(p.harga)} per slot.`).slice(0, 160);
  return { title: `${p.nama} — Kulakno`, description: deskripsi, openGraph: { title: p.nama, description: deskripsi, type: "website", images: gambarOg(p.foto_url) } };
}

export default async function DetailProduk({ params }) {
  const { id } = await params;
  const p = await getProduk(id);
  if (!p) notFound();
  const [terkait, varian, ulasan, toko] = await Promise.all([getProdukTerkait(p.kategori_id, p.id, 4), getVarian(p.id), getUlasan(p.id), getToko()]);
  const coret = p.harga_normal && p.harga_normal > p.harga;
  return (
    <div className="space-y-10">
      <CatatDilihat id={p.id} />
      <article className="grid gap-6 md:grid-cols-2">
        <Galeri fotos={[p.foto_url, ...(p.foto_urls ?? [])]} alt={p.nama} />
        <div className="space-y-3">
          <p className="text-sm font-medium text-emerald-700">
            {p.kategori ? <Link href={`/kategori/${p.kategori.slug}`} className="hover:underline">{p.kategori.nama}</Link> : "Tanpa kategori"}
            {p.badge && <span className="ml-2 rounded bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">{p.badge}</span>}
          </p>
          <h1 className="text-2xl font-bold">{p.nama}</h1>
          <p className="text-2xl font-bold text-emerald-700">
            {rupiah(p.harga)} <span className="text-sm font-normal text-gray-500">/ slot</span>
            {coret && <span className="ml-2 text-base font-normal text-gray-400 line-through">{rupiah(p.harga_normal)}</span>}
          </p>
          {ulasan.daftar.length > 0 && <p className="flex items-center gap-1.5 text-sm"><Ikon nama="bintang" isi className="h-4 w-4 text-amber-500" />{ulasan.rata.toFixed(1)} ({ulasan.daftar.length} ulasan)</p>}
          <p className="text-sm text-gray-500">Supplier: {p.supplier || "-"} · DP {p.dp_persen}% · pelunasan sisa via COD di luar aplikasi</p>
          <p className="whitespace-pre-line text-gray-700">{p.deskripsi || "Belum ada deskripsi."}</p>
          <OrderPanel produk={{ id: p.id, nama: p.nama, harga: p.harga, sisa_slot: p.sisa_slot }} varian={varian} waNomor={toko.wa} />
          <div className="flex items-center gap-2"><FavoritButton id={p.id} className="border" /><ShareButton judul={p.nama} /></div>
        </div>
      </article>
      <TanyaAI produkId={p.id} />
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Ulasan kualitas barang {ulasan.daftar.length > 0 && `(${ulasan.rata.toFixed(1)} dari 5)`}</h2>
        {ulasan.daftar.length === 0 ? <p className="text-sm text-gray-500">Belum ada ulasan.</p> : (
          <ul className="space-y-2">{ulasan.daftar.map((u) => (
            <li key={u.id} className="rounded-xl border bg-white p-3 text-sm"><p className="font-semibold">{u.nama} <Bintang n={u.rating} /></p><p className="whitespace-pre-line text-gray-700">{u.komentar}</p></li>
          ))}</ul>
        )}
        <FormUlasan produkId={p.id} />
      </section>
      {terkait.length > 0 && <section><h2 className="mb-3 text-lg font-bold">Item lain di kategori ini</h2><GridProduk items={terkait} kosong="" /></section>}
    </div>
  );
}