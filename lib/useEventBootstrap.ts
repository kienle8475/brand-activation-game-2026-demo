"use client";

import { useEffect, useState } from "react";
import { isFirebaseConfigured } from "@/lib/firebase";
import { ensureSeedData } from "@/lib/firestore";

export function useEventBootstrap() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configured = isFirebaseConfigured();

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    ensureSeedData()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Không khởi tạo được dữ liệu.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [configured]);

  return { configured, ready, error };
}
