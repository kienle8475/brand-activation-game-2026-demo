"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  clearStoredMssv,
  clearStoredStaffBooth,
  getStoredMssv,
  getStoredStaffBooth,
  setStoredMssv,
  setStoredStaffBooth,
} from "./session";

const listeners = new Set<() => void>();

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStoreChange);
  }
  return () => {
    listeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStoreChange);
    }
  };
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function useStoredMssv() {
  const mssv = useSyncExternalStore(subscribe, getStoredMssv, () => null);

  const setMssv = useCallback((value: string) => {
    setStoredMssv(value);
    emit();
  }, []);

  const clearMssv = useCallback(() => {
    clearStoredMssv();
    emit();
  }, []);

  return { mssv, setMssv, clearMssv };
}

export function useStoredStaffBooth() {
  const boothId = useSyncExternalStore(subscribe, getStoredStaffBooth, () => null);

  const setBoothId = useCallback((value: number) => {
    setStoredStaffBooth(value);
    emit();
  }, []);

  const clearBoothId = useCallback(() => {
    clearStoredStaffBooth();
    emit();
  }, []);

  return { boothId, setBoothId, clearBoothId };
}
