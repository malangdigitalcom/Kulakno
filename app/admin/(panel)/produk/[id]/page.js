import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { fotoProduk, rupiah, UUID_RE } from "@/lib/format";
import Ikon from "@/components/Ikon";
import ToggleAktif from "../ToggleAktif";

export const metadata = { title: "Detail Produk (Moderasi) — Admin Kulakno" };
export const dynamic = "force-dynamic";

export default async function DetailProdukAdmin({ params }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const db = supabaseAdmin();
  const [{ data: raw }, { data: varian }] = await Promise.all([
    db
      .from("produk")
      .select("id, nama, harga, harga_normal, slot_total, sisa_slot, dp_persen, badge, supplier, deskripsi, foto_url, foto_urls, batas_po, aktif, kategori:kategori_id(nama)")
      .eq("id", id)
      .maybeSingle(),
    db
      .from("produk_varian")
      .select("id, nama, harga")
      .eq("produk_id", id)
      .order("harga"),
  ]);

  if (!raw) notFound();
  const p = fotoProduk(raw);
  const galeri = [p.foto_url, ...(p.foto_urls ?? [])].filter(Boolean);

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50"
        >
          <Ikon nama="kiri" className="h-3.5 w-3.5" />
          <span>Kembali ke Dashboard</span>
        </Link>
        <ToggleAktif id={p.id} aktif={p.aktif} />
      </div>

      <article className="space-y-5 rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="w-full shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 sm:w-44">
            {galeri[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={galeri[0]}
                alt={p.nama}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center text-gray-400">
                <Ikon nama="paket" className="h-10 w-10" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-emerald-700">
                  {p.kategori?.nama ?? "Tanpa kategori"}
                </span>
                {p.badge && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {p.badge}
                  </span>
                )}
              </div>
              <h1 className="mt-1 font-display text-xl font-bold text-gray-900 sm:text-2xl">
                {p.nama}
              </h1>
              <p className="mt-0.5 text-xs text-gray-500">
                Supplier: <span className="font-medium text-gray-800">{p.supplier || "-"}</span>
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-gray-500">Harga / slot</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-emerald-700">
                  {rupiah(p.harga)}
                </dd>
                {p.harga_normal && (
                  <dd className="font-mono text-[11px] text-gray-400 line-through">
                    {rupiah(p.harga_normal)}
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-gray-500">Kuota Slot</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-gray-900">
                  {p.sisa_slot}/{p.slot_total}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">DP</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-gray-900">
                  {p.dp_persen}%
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Batas PO</dt>
                <dd className="mt-0.5 font-medium text-gray-900">
                  {p.batas_po
                    ? `${new Date(p.batas_po).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Jakarta",
                      })} WIB`
                    : "Tidak dibatasi"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {galeri.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {galeri.slice(1).map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${src}-${i}`}
                src={src}
                alt={`${p.nama} galeri ${i + 2}`}
                className="h-16 w-16 rounded-lg border border-gray-200 object-cover"
              />
            ))}
          </div>
        )}

        <div className="border-t border-gray-200 pt-4">
          <h2 className="text-sm font-semibold text-gray-900">Deskripsi Produk</h2>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-gray-700">
            {p.deskripsi || "Belum ada deskripsi produk."}
          </p>
        </div>

        {(varian ?? []).length > 0 && (
          <div className="border-t border-gray-200 pt-4">
            <h2 className="text-sm font-semibold text-gray-900">Varian Harga</h2>
            <ul className="mt-2 divide-y divide-gray-200 rounded-xl border border-gray-200">
              {varian.map((v) => (
                <li key={v.id} className="flex items-center justify-between px-3.5 py-2 text-xs sm:text-sm">
                  <span className="font-medium text-gray-800">{v.nama}</span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-700">
                    {rupiah(v.harga)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
