import type { Booth } from "./types";

export const BOOTH_SEED: Omit<Booth, "totalCheckins">[] = [
  { boothId: 1, name: "Cổng Chào", location: "Sân trường" },
  { boothId: 2, name: "Brand Lab", location: "Sảnh A" },
  { boothId: 3, name: "Photo Zone", location: "Sảnh B" },
  { boothId: 4, name: "Quiz Arena", location: "Hội trường nhỏ" },
  { boothId: 5, name: "Music Stage", location: "Sân khấu ngoài trời" },
  { boothId: 6, name: "Food Court", location: "Khu ẩm thực" },
  { boothId: 7, name: "VR Experience", location: "Phòng Lab" },
  { boothId: 8, name: "Career Hub", location: "Sảnh C" },
  { boothId: 9, name: "Finale Lounge", location: "Hội trường lớn" },
];

export const TOTAL_BOOTHS = BOOTH_SEED.length;

/** Percent positions on /quest-map.png (treasure map). */
export const CRYSTAL_SPOTS: { boothId: number; left: number; top: number }[] = [
  { boothId: 1, left: 18, top: 22 },
  { boothId: 2, left: 36, top: 15 },
  { boothId: 3, left: 54, top: 18 },
  { boothId: 4, left: 73, top: 24 },
  { boothId: 5, left: 84, top: 44 },
  { boothId: 6, left: 74, top: 70 },
  { boothId: 7, left: 50, top: 54 },
  { boothId: 8, left: 24, top: 72 },
  { boothId: 9, left: 30, top: 44 },
];

export function boothDocId(boothId: number) {
  return String(boothId);
}
