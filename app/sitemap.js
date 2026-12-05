import { getSemuaIdProduk } from "@/lib/data";

export const dynamic = "force-dynamic"; // produk baru langsung ikut (US-27)

export default async function sitemap() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const produk = await getSemuaIdProduk();
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/tentang` },
    ...produk.map((p) => ({ url: `${base}/produk/${p.id}`, lastModified: p.created_at })),
  ];
}
