"use client";

import { QRCodeSVG } from "qrcode.react";
import { Gift } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import type { Player } from "@/lib/types";

export function CouponPass({ player }: { player: Player }) {
  const couponValue = JSON.stringify({
    type: "GIFT",
    mssv: player.mssv,
    status: player.status,
  });

  return (
    <Panel className="text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-accent">
        <Gift />
      </div>
      <h2 className="font-display mt-3 text-xl text-accent">Digital Pass đổi quà</h2>
      <p className="mt-1 text-sm text-accent/70">
        {player.status === "REDEEMED"
          ? "Mã đã được xác nhận đổi quà."
          : "Đưa mã này cho ban tổ chức để nhận quà."}
      </p>
      <div className="mx-auto mt-4 w-fit rounded-3xl border-4 border-accent bg-primary-soft p-3">
        <QRCodeSVG
          value={couponValue}
          size={196}
          bgColor="#FBF2DB"
          fgColor="#4B6A9F"
          level="M"
        />
      </div>
      {player.hallPhotoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={player.hallPhotoUrl}
          alt="Ảnh hội trường"
          className="mt-4 h-32 w-full rounded-2xl object-cover"
        />
      )}
      <p className="mt-3 text-xs uppercase tracking-widest text-accent-deep">
        {player.mssv} · {player.status}
      </p>
    </Panel>
  );
}
