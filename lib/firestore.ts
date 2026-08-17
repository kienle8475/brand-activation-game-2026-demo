import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { BOOTH_SEED, boothDocId, TOTAL_BOOTHS } from "./booths";
import { getDb, getFirebaseStorage } from "./firebase";
import {
  buildQrPayload,
  mapCheckin,
  mapEventConfig,
  mapPlayer,
} from "./mappers";
import { isValidMssv, normalizeMssv } from "./session";
import type { Booth, CheckinRecord, EventConfig, Player } from "./types";

export async function ensureSeedData() {
  const db = getDb();
  const boothsSnap = await getDocs(collection(db, "booths"));
  if (boothsSnap.empty) {
    await Promise.all(
      BOOTH_SEED.map((booth) =>
        setDoc(doc(db, "booths", boothDocId(booth.boothId)), {
          boothId: booth.boothId,
          name: booth.name,
          location: booth.location,
          totalCheckins: 0,
        }),
      ),
    );
  }

  const configRef = doc(db, "event_config", "main");
  const configSnap = await getDoc(configRef);
  if (!configSnap.exists()) {
    await setDoc(configRef, {
      arenaOpenTime: Timestamp.fromMillis(Date.now() + 15 * 60 * 1000),
      isArenaActive: false,
      globalNotification: "Hoàn thành 9 booth để mở Đấu trường lớn.",
    });
  }
}

export async function registerPlayer(input: {
  mssv: string;
  name: string;
}): Promise<Player> {
  const mssv = normalizeMssv(input.mssv);
  if (!isValidMssv(mssv)) {
    throw new Error("MSSV không hợp lệ (5-20 ký tự chữ/số).");
  }
  const name = input.name.trim();
  if (name.length < 2 || name.length > 80) {
    throw new Error("Họ tên phải từ 2 đến 80 ký tự.");
  }

  const db = getDb();
  const refDoc = doc(db, "users", mssv);
  const existing = await getDoc(refDoc);
  if (existing.exists()) {
    return mapPlayer(existing.id, existing.data() as Record<string, unknown>);
  }

  const payload = {
    mssv,
    name,
    qrPayload: buildQrPayload(mssv),
    completedBooths: [] as number[],
    status: "IN_PROGRESS",
    hallPhotoUrl: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(refDoc, payload);
  const created = await getDoc(refDoc);
  return mapPlayer(created.id, created.data() as Record<string, unknown>);
}

export function subscribePlayer(
  mssv: string,
  onNext: (player: Player | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(getDb(), "users", mssv),
    (snap) => {
      if (!snap.exists()) onNext(null);
      else onNext(mapPlayer(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => onError?.(error),
  );
}

export function subscribeBooths(
  onNext: (booths: Booth[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    collection(getDb(), "booths"),
    (snap) => {
      const booths = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            boothId: Number(data.boothId),
            name: String(data.name || `Booth ${data.boothId}`),
            location: String(data.location || ""),
            totalCheckins: Number(data.totalCheckins || 0),
          } satisfies Booth;
        })
        .sort((a, b) => a.boothId - b.boothId);
      onNext(booths);
    },
    (error) => onError?.(error),
  );
}

export function subscribeEventConfig(
  onNext: (config: EventConfig) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(getDb(), "event_config", "main"),
    (snap) => onNext(mapEventConfig(snap.data() as Record<string, unknown> | undefined)),
    (error) => onError?.(error),
  );
}

export function subscribeUsers(
  onNext: (players: Player[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    collection(getDb(), "users"),
    (snap) => {
      onNext(
        snap.docs
          .map((d) => mapPlayer(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs),
      );
    },
    (error) => onError?.(error),
  );
}

export function subscribeRecentCheckins(
  onNext: (rows: CheckinRecord[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    query(collection(getDb(), "checkins"), orderBy("scannedAt", "desc"), limit(20)),
    (snap) => {
      onNext(snap.docs.map((d) => mapCheckin(d.id, d.data() as Record<string, unknown>)));
    },
    (error) => onError?.(error),
  );
}

export type CheckInResult =
  | { kind: "success"; player: Player; count: number }
  | { kind: "already"; player: Player }
  | { kind: "missing" };

export async function checkInPlayer(mssv: string, boothId: number): Promise<CheckInResult> {
  const normalized = normalizeMssv(mssv);
  if (!isValidMssv(normalized) || boothId < 1 || boothId > 9) {
    throw new Error("Dữ liệu quét không hợp lệ.");
  }

  const db = getDb();
  return runTransaction(db, async (tx) => {
    const userRef = doc(db, "users", normalized);
    const boothRef = doc(db, "booths", boothDocId(boothId));
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists()) return { kind: "missing" } as const;

    const player = mapPlayer(userSnap.id, userSnap.data() as Record<string, unknown>);
    if (player.completedBooths.includes(boothId)) {
      return { kind: "already", player } as const;
    }

    const boothSnap = await tx.get(boothRef);
    const nextBooths = [...player.completedBooths, boothId];
    const nextStatus =
      nextBooths.length >= TOTAL_BOOTHS ? "COMPLETED_BOOTHS" : player.status;

    tx.update(userRef, {
      completedBooths: nextBooths,
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    if (!boothSnap.exists()) {
      const meta = BOOTH_SEED.find((b) => b.boothId === boothId);
      tx.set(boothRef, {
        boothId,
        name: meta?.name ?? `Booth ${boothId}`,
        location: meta?.location ?? "",
        totalCheckins: 1,
      });
    } else {
      tx.update(boothRef, {
        totalCheckins: Number(boothSnap.data()?.totalCheckins || 0) + 1,
      });
    }

    const checkinRef = doc(collection(db, "checkins"));
    tx.set(checkinRef, {
      mssv: normalized,
      boothId,
      playerName: player.name,
      scannedAt: serverTimestamp(),
    });

    return {
      kind: "success",
      player: {
        ...player,
        completedBooths: nextBooths,
        status: nextStatus,
      },
      count: nextBooths.length,
    } as const;
  });
}

export async function uploadHallPhoto(mssv: string, file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Vui lòng chọn file ảnh.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ảnh tối đa 5MB.");
  }

  const storageRef = ref(getFirebaseStorage(), `hall-photos/${normalizeMssv(mssv)}.jpg`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  const url = await getDownloadURL(storageRef);
  await updateDoc(doc(getDb(), "users", normalizeMssv(mssv)), {
    hallPhotoUrl: url,
    status: "ARENA_JOINED",
    updatedAt: serverTimestamp(),
  });
  return url;
}

export async function updateEventConfig(patch: {
  arenaOpenTimeMs?: number | null;
  isArenaActive?: boolean;
  globalNotification?: string;
}) {
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.arenaOpenTimeMs !== undefined) {
    payload.arenaOpenTime =
      patch.arenaOpenTimeMs === null
        ? null
        : Timestamp.fromMillis(patch.arenaOpenTimeMs);
  }
  if (patch.isArenaActive !== undefined) payload.isArenaActive = patch.isArenaActive;
  if (patch.globalNotification !== undefined) {
    payload.globalNotification = patch.globalNotification.slice(0, 200);
  }
  await updateDoc(doc(getDb(), "event_config", "main"), payload);
}

export async function markRedeemed(mssv: string) {
  await updateDoc(doc(getDb(), "users", normalizeMssv(mssv)), {
    status: "REDEEMED",
    updatedAt: serverTimestamp(),
  });
}

export function playersToCsv(players: Player[]) {
  const header = [
    "mssv",
    "name",
    "status",
    "completedBooths",
    "hallPhotoUrl",
  ];
  const rows = players.map((p) =>
    [
      p.mssv,
      `"${p.name.replaceAll('"', '""')}"`,
      p.status,
      p.completedBooths.join("|"),
      p.hallPhotoUrl || "",
    ].join(","),
  );
  return [header.join(","), ...rows].join("\n");
}
