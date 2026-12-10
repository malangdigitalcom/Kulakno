// Menu panel admin — dikelompokkan agar rapi di sidebar desktop & drawer mobile
export const GRUP_MENU = [
  {
    judul: "Operasional PO & Mitra",
    items: [
      { href: "/admin", label: "Dashboard & Moderasi", labelPendek: "Ringkasan", ikon: "paket", cepat: true },
      { href: "/admin/pesanan", label: "Pesanan & Kirim PO", labelPendek: "Pesanan", ikon: "struk", cepat: true },
      { href: "/admin/po-supplier", label: "PO & Bayar Supplier", labelPendek: "PO Supplier", ikon: "uang", cepat: true },
      { href: "/admin/umkm", label: "Kelola UMKM", labelPendek: "UMKM", ikon: "user", cepat: true },
      { href: "/admin/supplier", label: "Kelola Supplier", labelPendek: "Supplier", ikon: "toko", cepat: true },
      { href: "/admin/kategori", labelPendek: "Kategori", label: "Kategori", ikon: "tag", cepat: true },
      { href: "/admin/ulasan", label: "Ulasan", labelPendek: "Ulasan", ikon: "bintang", cepat: true },
      { href: "/admin/banner", label: "Banner Promo", labelPendek: "Banner", ikon: "gambar", cepat: true },
    ],
  },
  {
    judul: "Pengaturan",
    items: [
      { href: "/admin/pengaturan", label: "Pengaturan Toko", labelPendek: "Pengaturan", ikon: "pengaturan" },
    ],
  },
  {
    judul: "Akses & Audit",
    items: [
      { href: "/admin/akun", label: "Akun Admin", labelPendek: "Akun Admin", ikon: "tim" },
      { href: "/admin/log", label: "Log Aktivitas", labelPendek: "Log", ikon: "riwayat" },
      { href: "/admin/password", label: "Ganti Password", labelPendek: "Password", ikon: "kunci" },
    ],
  },
];

export const MENU = GRUP_MENU.flatMap((g) => g.items);
