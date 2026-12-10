import { getToko } from "@/lib/pengaturan";
import FormPengaturan from "./FormPengaturan";

export const metadata = { title: "Pengaturan — Admin Kulakno" };

export default async function Pengaturan() {
  const t = await getToko();
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-emerald-700">Profil &amp; kontak</p>
        <h1 className="mt-0.5 text-2xl font-bold text-gray-900">Pengaturan Profil Kulakno</h1>
      </div>
      <FormPengaturan awal={{ nama: t.nama, wa: t.wa, jam_buka: t.jamBuka, alamat: t.alamat }} />
    </div>
  );
}
