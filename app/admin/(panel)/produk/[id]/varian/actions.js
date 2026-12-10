"use server";
import { requireAdmin } from "@/lib/auth";

export async function tambahVarian() {
  await requireAdmin();
  return { error: "Pengelolaan varian produk kini dilakukan oleh Supplier melalui Portal Supplier." };
}

export async function hapusVarian() {
  await requireAdmin();
}
