export const PLAYER_KEY = "hssv-player-mssv";
export const STAFF_BOOTH_KEY = "hssv-staff-booth";

export function getStoredMssv(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(PLAYER_KEY);
}

export function setStoredMssv(mssv: string) {
  window.localStorage.setItem(PLAYER_KEY, mssv);
}

export function clearStoredMssv() {
  window.localStorage.removeItem(PLAYER_KEY);
}

export function getStoredStaffBooth(): number | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STAFF_BOOTH_KEY);
  const n = raw ? Number(raw) : NaN;
  return Number.isInteger(n) && n >= 1 && n <= 9 ? n : null;
}

export function setStoredStaffBooth(boothId: number) {
  window.localStorage.setItem(STAFF_BOOTH_KEY, String(boothId));
}

export function clearStoredStaffBooth() {
  window.localStorage.removeItem(STAFF_BOOTH_KEY);
}

export function normalizeMssv(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidMssv(value: string) {
  return /^[A-Z0-9]{5,20}$/.test(normalizeMssv(value));
}
