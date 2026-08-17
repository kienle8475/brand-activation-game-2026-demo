"use client";

import { Panel } from "@/components/ui/Panel";
import { BOOTH_SEED } from "@/lib/booths";
import type { Booth } from "@/lib/types";

export function BoothPicker({
  booths,
  onSelect,
}: {
  booths: Booth[];
  onSelect: (boothId: number) => void;
}) {
  const list = booths.length ? booths : BOOTH_SEED.map((b) => ({ ...b, totalCheckins: 0 }));

  return (
    <Panel>
      <h2 className="font-display text-lg text-accent">Chọn booth đang trực</h2>
      <p className="mt-1 text-sm text-accent/70">Lựa chọn được lưu trên thiết bị này.</p>
      <div className="mt-4 grid grid-cols-1 gap-2">
        {list.map((booth) => (
          <button
            key={booth.boothId}
            type="button"
            onClick={() => onSelect(booth.boothId)}
            className="flex items-center justify-between rounded-2xl bg-primary-soft/80 px-4 py-3 text-left"
          >
            <span>
              <span className="block text-sm font-semibold">
                Booth {booth.boothId} · {booth.name}
              </span>
              <span className="text-xs text-accent/70">{booth.location}</span>
            </span>
            <span className="text-xs text-accent-deep">{booth.totalCheckins} check-in</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}
