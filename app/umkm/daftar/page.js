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
    <div className="mx-auto mt-4 max-w-md rounded-xl border border-gray-200 bg-white p-5 sm:mt-8 sm:p-6">
      <p className="text-xs font-medium text-emerald-700">Mitra buying group</p>
      <h1 className="mt-0.5 mb-1 text-xl font-bold text-gray-900">Daftar Akun UMKM</h1>
      <p className="mb-4 text-sm text-gray-600">Akun UMKM wajib sebelum memesan slot PO — mencegah PO palsu.</p>
      <FormDaftar next={next} />
      <p className="mt-4 text-sm text-gray-600">
        Sudah punya akun?{" "}
        <Link href={`/umkm/login?next=${encodeURIComponent(next)}`} className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
}
