import type { Timestamp } from "firebase/firestore";
import type { CheckinRecord, EventConfig, Player, PlayerStatus, QrPayload } from "./types";

export function timestampToMs(value: unknown): number {
  if (!value) return 0;
  if (typeof value === "number") return value;
  const ts = value as Timestamp;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  return 0;
}

export function mapPlayer(id: string, data: Record<string, unknown>): Player {
  const completed = Array.isArray(data.completedBooths)
    ? data.completedBooths.map((n) => Number(n)).filter((n) => n >= 1 && n <= 9)
    : [];

  const status = (data.status as PlayerStatus) || "IN_PROGRESS";

  return {
    mssv: String(data.mssv || id),
    name: String(data.name || ""),
    qrPayload: String(data.qrPayload || id),
    completedBooths: completed,
    status,
    hallPhotoUrl: data.hallPhotoUrl ? String(data.hallPhotoUrl) : undefined,
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

export function mapEventConfig(data: Record<string, unknown> | undefined): EventConfig {
  if (!data) {
    return { arenaOpenTimeMs: null, isArenaActive: false, globalNotification: "" };
  }
  return {
    arenaOpenTimeMs: data.arenaOpenTime ? timestampToMs(data.arenaOpenTime) : null,
    isArenaActive: Boolean(data.isArenaActive),
    globalNotification: String(data.globalNotification || ""),
  };
}

export function mapCheckin(id: string, data: Record<string, unknown>): CheckinRecord {
  return {
    id,
    mssv: String(data.mssv || ""),
    boothId: Number(data.boothId || 0),
    playerName: String(data.playerName || ""),
    scannedAtMs: timestampToMs(data.scannedAt),
  };
}

export function buildQrPayload(mssv: string): string {
  const payload: QrPayload = { mssv, v: 1 };
  return JSON.stringify(payload);
}

export function parseQrPayload(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;
  try {
    const parsed = JSON.parse(text) as QrPayload;
    if (parsed?.mssv) return String(parsed.mssv).trim().toUpperCase();
  } catch {
    // plain MSSV
  }
  const mssv = text.toUpperCase().replace(/\s+/g, "");
  return /^[A-Z0-9]{5,20}$/.test(mssv) ? mssv : null;
}

export function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function shouldShowArena(player: Player, config: EventConfig) {
  return (
    player.status !== "IN_PROGRESS" ||
    player.completedBooths.length >= 9 ||
    config.isArenaActive
  );
}

export function isCountdownFinished(config: EventConfig, now = Date.now()) {
  if (!config.arenaOpenTimeMs) return false;
  return now >= config.arenaOpenTimeMs;
}
