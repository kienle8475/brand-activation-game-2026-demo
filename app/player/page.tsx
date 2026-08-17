"use client";

import { useEffect, useState } from "react";
import { CouponPass } from "@/components/player/CouponPass";
import { CountdownScreen } from "@/components/player/CountdownScreen";
import { HallPhotoForm } from "@/components/player/HallPhotoForm";
import { PersonalQR } from "@/components/player/PersonalQR";
import { QuestMap } from "@/components/player/QuestMap";
import { RegisterForm } from "@/components/player/RegisterForm";
import { AppShell } from "@/components/ui/AppShell";
import { Button } from "@/components/ui/Button";
import { FirebaseMissing } from "@/components/ui/FirebaseMissing";
import { Panel } from "@/components/ui/Panel";
import { TOTAL_BOOTHS } from "@/lib/booths";
import {
  subscribeBooths,
  subscribeEventConfig,
  subscribePlayer,
} from "@/lib/firestore";
import { isCountdownFinished, shouldShowArena } from "@/lib/mappers";
import { useEventBootstrap } from "@/lib/useEventBootstrap";
import { useStoredMssv } from "@/lib/useSession";
import type { Booth, EventConfig, Player } from "@/lib/types";

export default function PlayerPage() {
  const { configured, ready, error } = useEventBootstrap();
  const { mssv, setMssv, clearMssv } = useStoredMssv();
  const [player, setPlayer] = useState<Player | null>(null);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [config, setConfig] = useState<EventConfig>({
    arenaOpenTimeMs: null,
    isArenaActive: false,
    globalNotification: "",
  });
  const [now, setNow] = useState(0);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timeout = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 500);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const unsubBooths = subscribeBooths(setBooths);
    const unsubConfig = subscribeEventConfig(setConfig);
    return () => {
      unsubBooths();
      unsubConfig();
    };
  }, [ready]);

  useEffect(() => {
    if (!ready || !mssv) return;
    return subscribePlayer(mssv, setPlayer);
  }, [ready, mssv]);

  if (!configured) return <FirebaseMissing />;

  if (error) {
    return (
      <AppShell title="Player" backHref="/">
        <Panel>
          <p className="text-sm text-secondary-deep">{error}</p>
        </Panel>
      </AppShell>
    );
  }

  if (!ready) {
    return (
      <AppShell title="Player" subtitle="Đang tải sự kiện..." backHref="/" />
    );
  }

  if (!mssv) {
    return (
      <AppShell title="Cổng Đăng ký" subtitle="Đăng ký để nhận QR cá nhân" backHref="/">
        <RegisterForm onRegistered={setMssv} />
      </AppShell>
    );
  }

  if (!player) {
    return (
      <AppShell title="Cổng Đăng ký" subtitle="Đang tải hồ sơ..." backHref="/">
        <Button
          variant="ghost"
          onClick={() => {
            clearMssv();
          }}
        >
          Đăng ký tài khoản khác
        </Button>
      </AppShell>
    );
  }

  const completed = player.completedBooths.length >= TOTAL_BOOTHS;
  const arena = shouldShowArena(player, config);
  const countdownDone = isCountdownFinished(config, now);
  const hasPhoto = Boolean(player.hallPhotoUrl);
  const logout = (
    <button
      type="button"
      className="text-xs text-primary-soft/80 underline"
      onClick={() => {
        clearMssv();
        setPlayer(null);
      }}
    >
      Đổi MSSV
    </button>
  );

  if (hasPhoto || player.status === "REDEEMED") {
    return (
      <AppShell title="Mã đổi quà" subtitle={player.name} backHref="/" action={logout}>
        <CouponPass player={player} />
      </AppShell>
    );
  }

  if (arena && !countdownDone) {
    return (
      <AppShell title="Đấu trường lớn" backHref="/" action={logout}>
        <CountdownScreen config={config} lockedByCompletion={completed} />
      </AppShell>
    );
  }

  if (arena && countdownDone && completed && !hasPhoto) {
    return (
      <AppShell title="Hội trường" subtitle="Check-in ảnh để nhận quà" backHref="/" action={logout}>
        <HallPhotoForm mssv={player.mssv} onUploaded={() => undefined} />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Bản đồ 9 Booth"
      subtitle={`${player.completedBooths.length}/${TOTAL_BOOTHS} hoàn thành`}
      backHref="/"
      action={logout}
    >
      {config.globalNotification && (
        <p className="mb-4 rounded-2xl bg-accent/70 px-4 py-3 text-sm text-primary-soft">
          {config.globalNotification}
        </p>
      )}
      {countdownDone && !completed && (
        <p className="mb-4 rounded-2xl bg-secondary px-4 py-3 text-sm text-primary-soft">
          Đấu trường đã mở. Hoàn thành 9 booth để nhận mã đổi quà.
        </p>
      )}
      <QuestMap booths={booths} completedBooths={player.completedBooths} />
      <div className="mt-4">
        <PersonalQR player={player} />
      </div>
    </AppShell>
  );
}
