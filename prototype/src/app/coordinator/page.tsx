"use client";

import { useEffect } from "react";
import { useGo } from "@/lib/store.tsx";

/* The console opens on the page for the edition's current phase. */
export default function CoordinatorHome() {
  const go = useGo();
  useEffect(() => { go("/coordinator/setup"); }, [go]);
  return null;
}
