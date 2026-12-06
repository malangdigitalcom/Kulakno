import Button from "./Button";
import QuotaBar from "./QuotaBar";
import { TagKategori } from "./Chip";
import { buatLinkWA, rupiah } from "@/lib/wa";

export default function ProductCard({ produk }) {
  const { nama, kategori, asal, satuan, hargaEceran, hargaGrosir, terisi, kuota, foto } = produk;
  const hemat = Math.round(((hargaEceran - hargaGrosir) / hargaEceran) * 100);
  const pesan = `Halo Kulakno, saya mau ikut patungan: ${nama}. Mohon info cara pesannya.`;

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-line-strong">
      {foto ? (
        <img src={foto} alt={nama} className="w-full" />
      ) : (
        <div className="flex h-40 items-center justify-center border-b border-line bg-sand font-heading text-4xl font-semibold text-secondary">
          {nama.charAt(0)}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <TagKategori>{kategori}</TagKategori>
        <h3 className="mt-3 font-heading text-xl font-semibold leading-snug">{nama}</h3>
        <p className="mt-1 text-sm text-muted">Asal barang: {asal}</p>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-lg font-bold text-ink">{rupiah(hargaGrosir)}</span>
          <span className="text-xs text-muted">/ {satuan}</span>
          <span className="text-sm text-faint line-through">{rupiah(hargaEceran)}</span>
        </div>
        <p className="text-xs font-medium text-tertiary">Lebih murah {hemat}% dari harga eceran</p>

        <div className="mt-4">
          <QuotaBar terisi={terisi} kuota={kuota} />
        </div>

        <Button
          href={buatLinkWA(pesan)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 w-full"
        >
          Pesan lewat WhatsApp
        </Button>
      </div>
    </article>
  );
}
