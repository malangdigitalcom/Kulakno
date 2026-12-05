import { getToko } from "@/lib/pengaturan";
import FormPengaturan from "./FormPengaturan";

export const metadata = { title: "Pengaturan — Admin Kulakno" };

export default async function Pengaturan() {
  const t = await getToko();
  return (<div><h1 className="mb-4 text-xl font-bold">Pengaturan Profil Kulakno</h1><FormPengaturan awal={{ nama: t.nama, wa: t.wa, jam_buka: t.jamBuka, alamat: t.alamat }} /></div>);
}
