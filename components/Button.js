const VARIAN = {
  utama: "bg-primary text-white hover:bg-primary-hover active:bg-primary-active",
  garis: "border-[1.5px] border-primary bg-transparent text-primary hover:bg-sand",
  hantu: "bg-transparent text-muted hover:bg-sand",
  bahaya: "bg-error text-white hover:bg-[#B91C1C]",
};

const UKURAN = {
  kecil: "h-[34px] px-4 text-sm",
  sedang: "h-[42px] px-6 text-[15px]",
  besar: "h-[50px] px-8 text-[15px]",
};

export default function Button({
  varian = "utama",
  ukuran = "sedang",
  href,
  className = "",
  children,
  ...props
}) {
  const kelas = `inline-flex items-center justify-center gap-2 rounded-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${VARIAN[varian]} ${UKURAN[ukuran]} ${className}`;

  if (href) {
    return (
      <a href={href} className={kelas} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button className={kelas} {...props}>
      {children}
    </button>
  );
}
