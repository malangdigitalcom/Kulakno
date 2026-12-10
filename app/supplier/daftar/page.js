import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupplier } from "@/lib/auth";
import { nextAman } from "@/lib/po";
import FormDaftarSupplier from "./FormDaftarSupplier";

export const metadata = { title: "Daftar Akun Supplier — Kulakno" };
export const dynamic = "force-dynamic";

export default async function DaftarSupplier({ searchParams }) {
  const sp = await searchParams;
  const next = nextAman(sp.next, "/supplier");
  if (await getSupplier()) redirect(next);
  return (
    <div className="mx-auto mt-4 max-w-md rounded-xl border border-gray-200 bg-white p-5 sm:mt-8 sm:p-6">
      <p className="text-xs font-medium text-emerald-700">Mitra pemasok bahan baku</p>
      <h1 className="mt-0.5 mb-1 text-xl font-bold text-gray-900">Daftar Akun Supplier</h1>
      <p className="mb-4 text-sm text-gray-600">
        Kelola produk grosir Anda langsung. Akun baru akan diverifikasi admin Kulakno sebelum produk tayang ke katalog.
      </p>
      <FormDaftarSupplier next={next} />
      <p className="mt-4 text-sm text-gray-600">
        Sudah punya akun supplier?{" "}
        <Link href={`/supplier/login?next=${encodeURIComponent(next)}`} className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
}
