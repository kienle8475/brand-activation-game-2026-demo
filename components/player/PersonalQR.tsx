"use client";

import { QRCodeSVG } from "qrcode.react";
import { Panel } from "@/components/ui/Panel";
import type { Player } from "@/lib/types";

export function PersonalQR({ player }: { player: Player }) {
  return (
    <Panel className="text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-deep">
        Mã QR Check In
      </p>
      <h3 className="mt-1 font-display text-lg text-accent">{player.name}</h3>
      <p className="text-sm text-accent/70">
        {player.mssv}
      </p>
      <div className="mx-auto mt-4 w-fit rounded-3xl border-4 border-accent bg-primary-soft p-3">
        <QRCodeSVG
          value={player.qrPayload}
          size={196}
          bgColor="#FBF2DB"
          fgColor="#705191"
          level="M"
        />
      </div>
      <p className="mt-3 text-xs text-accent/70">
        Đưa mã này cho Staff tại mỗi booth để check-in.
      </p>
    </Panel>
  );
}
