import KeranjangView from "./KeranjangView";
import { getToko } from "@/lib/pengaturan";

export const metadata = { title: "Keranjang — Kulakno" };

export default async function Keranjang() {
  const TOKO = await getToko();
  return (<div><h1 className="mb-4 text-2xl font-bold">Keranjang Kulakan</h1><KeranjangView waNomor={TOKO.wa} /></div>);
}
