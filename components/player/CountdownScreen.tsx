"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { formatCountdown } from "@/lib/mappers";
import type { EventConfig } from "@/lib/types";

export function CountdownScreen({
  config,
  lockedByCompletion,
}: {
  config: EventConfig;
  lockedByCompletion: boolean;
}) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timeout = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(id);
    };
  }, []);

  const remaining = config.arenaOpenTimeMs ? config.arenaOpenTimeMs - now : null;
  const label = useMemo(() => {
    if (remaining === null) return "--:--";
    return formatCountdown(remaining);
  }, [remaining]);

  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
      <motion.p
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs font-semibold uppercase tracking-[0.25em] text-primary"
      >
        {lockedByCompletion ? "9/9 booth hoàn thành" : "Sự kiện tập trung"}
      </motion.p>
      <motion.h2
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="font-display mt-4 max-w-sm text-3xl leading-tight text-primary-soft"
      >
        ĐẤU TRƯỜNG LỚN NHẤT ĐÃ MỞ CỬA
      </motion.h2>
      <div className="mt-8 rounded-[2rem] border-2 border-secondary bg-accent/50 px-8 py-6 glow-primary">
        <p className="text-xs uppercase tracking-[0.3em] text-secondary">Countdown</p>
        <p className="mt-2 font-display text-5xl text-primary">{label}</p>
      </div>
      {config.globalNotification && (
        <p className="mt-6 max-w-sm text-sm text-primary-soft/85">
          {config.globalNotification}
        </p>
      )}
      {remaining === null && (
        <p className="mt-4 text-sm text-primary-soft/80">
          Chờ Admin cài đặt thời gian mở đấu trường.
        </p>
      )}
    </div>
  );
}
