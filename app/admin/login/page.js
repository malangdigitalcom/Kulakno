import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import FormLogin from "./FormLogin";

export const metadata = { title: "Login Admin — Kulakno" };
export const dynamic = "force-dynamic";

export default async function LoginAdmin() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="mx-auto mt-10 max-w-sm rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-xl font-bold">Login Admin Kulakno</h1>
      <FormLogin />
    </div>
  );
}
