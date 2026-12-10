import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import FormLogin from "./FormLogin";

export const metadata = { title: "Login Admin — Kulakno" };
export const dynamic = "force-dynamic";

export default async function LoginAdmin() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="mx-auto mt-6 max-w-sm rounded-xl border border-gray-200 bg-white p-5 sm:mt-10 sm:p-6">
      <p className="text-xs font-medium text-emerald-700">Panel koordinator</p>
      <h1 className="mt-0.5 mb-4 text-xl font-bold text-gray-900">Login Admin Kulakno</h1>
      <FormLogin />
    </div>
  );
}
