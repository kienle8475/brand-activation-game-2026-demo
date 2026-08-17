export type PlayerStatus =
  | "IN_PROGRESS"
  | "COMPLETED_BOOTHS"
  | "ARENA_JOINED"
  | "REDEEMED";

export interface Player {
  mssv: string;
  name: string;
  qrPayload: string;
  completedBooths: number[];
  status: PlayerStatus;
  hallPhotoUrl?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface Booth {
  boothId: number;
  name: string;
  location: string;
  totalCheckins: number;
}

export interface EventConfig {
  arenaOpenTimeMs: number | null;
  isArenaActive: boolean;
  globalNotification: string;
}

export interface CheckinRecord {
  id: string;
  mssv: string;
  boothId: number;
  playerName: string;
  scannedAtMs: number;
}

export interface QrPayload {
  mssv: string;
  v: 1;
}
