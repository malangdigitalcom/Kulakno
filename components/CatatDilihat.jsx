"use client";
import { useEffect } from "react";
import { useApp } from "@/components/AppState";

export default function CatatDilihat({ id }) {
  const { siap, catatDilihat } = useApp();
  useEffect(() => { if (siap) catatDilihat(id); }, [siap, id, catatDilihat]);
  return null;
}
