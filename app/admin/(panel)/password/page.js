import FormPassword from "./FormPassword";

export const metadata = { title: "Ganti Password — Admin Kulakno" };

export default function HalamanPassword() {
  return (
    <div className="max-w-md rounded-xl border bg-white p-6">
      <h1 className="mb-4 text-xl font-bold">Ganti Password</h1>
      <FormPassword />
    </div>
  );
}
