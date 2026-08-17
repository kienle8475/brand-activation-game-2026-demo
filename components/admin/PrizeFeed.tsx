"use client";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { markRedeemed } from "@/lib/firestore";
import type { Player } from "@/lib/types";

export function PrizeFeed({ players }: { players: Player[] }) {
  const photos = players.filter((p) => p.hallPhotoUrl);

  if (!photos.length) {
    return (
      <Panel>
        <h2 className="font-display text-lg">Duyệt ảnh & đổi quà</h2>
        <p className="mt-2 text-sm text-accent/70">Chưa có ảnh hội trường.</p>
      </Panel>
    );
  }

  return (
    <Panel className="h-full">
      <h2 className="font-display text-lg">Duyệt ảnh & đổi quà</h2>
      <div className="mt-4 max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        {photos.map((player) => (
          <div key={player.mssv} className="rounded-2xl bg-primary-soft/80 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={player.hallPhotoUrl}
              alt={player.name}
              className="h-40 w-full rounded-xl object-cover"
            />
            <div className="mt-2 flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">{player.name}</p>
                <p className="text-xs text-accent/70">
                  {player.mssv} · {player.status}
                </p>
              </div>
              {player.status !== "REDEEMED" ? (
                <Button
                  className="w-auto min-w-28 px-3"
                  type="button"
                  onClick={() => markRedeemed(player.mssv)}
                >
                  Đổi quà
                </Button>
              ) : (
                <span className="text-xs font-semibold text-accent-deep">ĐÃ ĐỔI</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
