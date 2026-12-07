"use client";
import { useId } from "react";

export default function Input({ label, bantuan, galat, className = "", ...props }) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={!!galat}
        className={`h-[42px] w-full rounded-sm border-[1.5px] bg-white px-3.5 text-base text-ink placeholder:text-faint disabled:bg-[#F5F5F4] disabled:opacity-50 focus:outline-none ${
          galat
            ? "border-error focus:shadow-[0_0_0_3px_rgb(220_38_38/0.15)]"
            : "border-line-strong focus:border-primary focus:shadow-[0_0_0_3px_rgb(194_65_12/0.15)]"
        }`}
        {...props}
      />
      {(galat || bantuan) && (
        <p className={`mt-1 text-xs ${galat ? "text-error" : "text-muted"}`}>{galat || bantuan}</p>
      )}
    </div>
  );
}
