export function FilterChip({ terpilih = false, className = "", children, ...props }) {
  return (
    <button
      aria-pressed={terpilih}
      className={`h-8 rounded-sm border px-3.5 text-sm font-medium transition-colors ${
        terpilih
          ? "border-primary bg-primary text-white"
          : "border-line-strong bg-white text-ink hover:bg-sand"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

const STATUS = {
  sukses: "bg-[#DCFCE7] text-[#166534]",
  peringatan: "bg-[#FEF3C7] text-[#92400E]",
  galat: "bg-[#FEE2E2] text-[#991B1B]",
};

export function StatusChip({ jenis = "sukses", children }) {
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 text-xs font-medium ${STATUS[jenis]}`}>
      {children}
    </span>
  );
}

// Tag kategori hijau hutan (gaya "overline")
export function TagKategori({ children }) {
  return (
    <span className="inline-block rounded-sm bg-tertiary/10 px-2 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.09em] text-tertiary">
      {children}
    </span>
  );
}
