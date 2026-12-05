import Link from "next/link";
import { redirect } from "next/navigation";
import { getUmkm } from "@/lib/auth";
import { nextAman } from "@/lib/po";
import FormDaftar from "./FormDaftar";

export const metadata = { title: "Daftar Akun UMKM — Kulakno" };
export const dynamic = "force-dynamic";

export default async function Daftar({ searchParams }) {
  const sp = await searchParams;
  const next = nextAman(sp.next);
  if (await getUmkm()) redirect(next);
  return (
    <div className="mx-auto max-w-sm rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-xl font-bold">Daftar Akun UMKM</h1>
      <p className="mb-4 text-sm text-gray-600">Akun UMKM wajib sebelum memesan slot PO — mencegah PO palsu.</p>
      <FormDaftar next={next} />
      <p className="mt-3 text-sm">Sudah punya akun? <Link href={`/umkm/login?next=${encodeURIComponent(next)}`} className="text-emerald-700 underline">Masuk</Link></p>
    </div>
  );
}
