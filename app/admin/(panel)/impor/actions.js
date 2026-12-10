"use server";
import { requireAdmin } from "@/lib/auth";

export async function imporCsv() {
  await requireAdmin();
  return { error: "Impor CSV produk kini dikelola oleh Supplier melalui Portal Supplier (/supplier/impor)." };
}
