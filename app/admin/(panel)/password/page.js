import FormPassword from "./FormPassword";

export const metadata = { title: "Ganti Password — Admin Kulakno" };

export default function HalamanPassword() {
  return (
    <div className="max-w-md space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Keamanan akun</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Ganti Password</h1>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <FormPassword />
      </div>
    </div>
  );
}
