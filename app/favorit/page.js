import DaftarFavorit from "./DaftarFavorit";

export const metadata = { title: "Favorit — Kulakno" };

export default function HalamanFavorit() {
  return (<div><h1 className="mb-4 text-2xl font-bold">Daftar Belanja Rutin (Favorit)</h1><DaftarFavorit /></div>);
}
