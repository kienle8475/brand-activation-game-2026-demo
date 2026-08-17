"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { BOOTH_SEED, CRYSTAL_SPOTS } from "@/lib/booths";
import type { Booth } from "@/lib/types";

export function QuestMap({
  booths,
  completedBooths,
}: {
  booths: Booth[];
  completedBooths: number[];
}) {
  const done = new Set(completedBooths);
  const [activeId, setActiveId] = useState<number | null>(null);
  const list = booths.length ? booths : BOOTH_SEED.map((b) => ({ ...b, totalCheckins: 0 }));

  const pathD = useMemo(() => {
    return CRYSTAL_SPOTS.map((spot, i) => `${i === 0 ? "M" : "L"} ${spot.left} ${spot.top}`).join(" ");
  }, []);

  const active =
    list.find((b) => b.boothId === activeId) ??
    list.find((b) => !done.has(b.boothId)) ??
    list[0];

  return (
    <div>
      <div className="relative overflow-hidden rounded-[1.6rem] border-4 border-[#5c3d24] shadow-[0_12px_30px_rgba(60,30,10,0.35)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/quest-map.png" alt="Bản đồ 9 booth" className="block w-full" />

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d={pathD}
            fill="none"
            stroke="#4a2f18"
            strokeWidth="0.9"
            strokeDasharray="2.2 1.6"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>

        {CRYSTAL_SPOTS.map((spot, index) => {
          const booth = list.find((b) => b.boothId === spot.boothId);
          const completed = done.has(spot.boothId);
          const selected = active?.boothId === spot.boothId;

          return (
            <motion.button
              key={spot.boothId}
              type="button"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: selected ? 1.12 : 1, opacity: 1 }}
              transition={{ delay: index * 0.05, type: "spring", stiffness: 260, damping: 18 }}
              onClick={() => setActiveId(spot.boothId)}
              className="absolute -translate-x-1/2 -translate-y-[70%] focus:outline-none"
              style={{ left: `${spot.left}%`, top: `${spot.top}%` }}
              aria-label={`${booth?.name ?? `Booth ${spot.boothId}`}${completed ? " đã hoàn thành" : ""}`}
            >
              <span
                className={`relative block h-12 w-12 sm:h-14 sm:w-14 ${
                  completed ? "drop-shadow-[0_0_10px_rgba(244,208,111,0.95)]" : "drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/quartz-crystal.png"
                  alt=""
                  className={`h-full w-full object-contain mix-blend-screen ${
                    completed ? "brightness-125" : "brightness-90 saturate-75 opacity-90"
                  }`}
                />
                <span className="absolute -bottom-0.5 left-1/2 flex h-4 min-w-4 -translate-x-1/2 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-primary-soft">
                  {completed ? <Check size={10} /> : spot.boothId}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {active && (
        <div className="mt-3 rounded-2xl bg-primary-soft/90 px-4 py-3 text-sm">
          <p className="font-semibold text-accent">
            Booth {active.boothId} · {active.name}
          </p>
          <p className="mt-0.5 text-xs text-accent/70">
            {active.location} · {done.has(active.boothId) ? "Đã hoàn thành" : "Chưa check-in"}
          </p>
        </div>
      )}
    </div>
  );
}
