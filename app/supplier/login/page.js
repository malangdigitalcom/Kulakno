import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupplier } from "@/lib/auth";
import { nextAman } from "@/lib/po";
import FormLoginSupplier from "./FormLoginSupplier";

export const metadata = { title: "Masuk Supplier — Kulakno" };
export const dynamic = "force-dynamic";

export default async function LoginSupplier({ searchParams }) {
  const sp = await searchParams;
  const next = nextAman(sp.next, "/supplier");
  if (await getSupplier()) redirect(next);
  return (
    <div className="mx-auto mt-4 max-w-sm rounded-xl border border-gray-200 bg-white p-5 sm:mt-8 sm:p-6">
      <p className="text-xs font-medium text-emerald-700">Mitra pemasok bahan baku</p>
      <h1 className="mt-0.5 mb-4 text-xl font-bold text-gray-900">Masuk Akun Supplier</h1>
      <FormLoginSupplier next={next} />
      <p className="mt-4 text-sm text-gray-600">
        Belum terdaftar sebagai supplier?{" "}
        <Link href={`/supplier/daftar?next=${encodeURIComponent(next)}`} className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Daftar Supplier
        </Link>
      </p>
    </div>
  );
}
