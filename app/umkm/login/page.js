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
    <div className="mx-auto mt-4 max-w-sm rounded-xl border border-gray-200 bg-white p-5 sm:mt-8 sm:p-6">
      <p className="text-xs font-medium text-emerald-700">Mitra buying group</p>
      <h1 className="mt-0.5 mb-4 text-xl font-bold text-gray-900">Masuk Akun UMKM</h1>
      <FormLoginUmkm next={next} />
      <p className="mt-4 text-sm text-gray-600">
        Belum punya akun?{" "}
        <Link href={`/umkm/daftar?next=${encodeURIComponent(next)}`} className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Daftar
        </Link>
      </p>
      <p className="mt-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
        Ingin memasok stok barang?{" "}
        <Link href="/supplier/login" className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Masuk Portal Supplier
        </Link>
      </p>
    </div>
  );
}
