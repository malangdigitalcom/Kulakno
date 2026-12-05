import Link from "next/link";
import { redirect } from "next/navigation";
import { getUmkm } from "@/lib/auth";
import { nextAman } from "@/lib/po";
import FormLoginUmkm from "./FormLoginUmkm";

export const metadata = { title: "Masuk UMKM — Kulakno" };
export const dynamic = "force-dynamic";

export default async function LoginUmkm({ searchParams }) {
  const sp = await searchParams;
  const next = nextAman(sp.next);
  if (await getUmkm()) redirect(next);
  return (
    <div className="mx-auto max-w-sm rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-xl font-bold">Masuk Akun UMKM</h1>
      <FormLoginUmkm next={next} />
      <p className="mt-3 text-sm">Belum punya akun? <Link href={`/umkm/daftar?next=${encodeURIComponent(next)}`} className="text-emerald-700 underline">Daftar</Link></p>
    </div>
  );
}
