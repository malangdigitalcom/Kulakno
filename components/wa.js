// Ganti dengan nomor WhatsApp admin Kulakno (format internasional, tanpa + atau spasi)
export const NOMOR_WA = "628123456789";

export function buatLinkWA(teks, nomor = NOMOR_WA) {
  return `https://wa.me/${nomor}?text=${encodeURIComponent(teks)}`;
}

export const rupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka || 0);
