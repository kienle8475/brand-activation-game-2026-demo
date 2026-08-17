"use client";

import { useEffect, useState } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { PlayerTable } from "@/components/admin/PlayerTable";
import { PrizeFeed } from "@/components/admin/PrizeFeed";
import { AppShell } from "@/components/ui/AppShell";
import { FirebaseMissing } from "@/components/ui/FirebaseMissing";
import { Panel } from "@/components/ui/Panel";
import {
  subscribeBooths,
  subscribeEventConfig,
  subscribeUsers,
} from "@/lib/firestore";
import { useEventBootstrap } from "@/lib/useEventBootstrap";
import type { Booth, EventConfig, Player } from "@/lib/types";

export default function AdminPage() {
  const { configured, ready, error } = useEventBootstrap();
  const [players, setPlayers] = useState<Player[]>([]);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [config, setConfig] = useState<EventConfig>({
    arenaOpenTimeMs: null,
    isArenaActive: false,
    globalNotification: "",
  });

  useEffect(() => {
    if (!ready) return;
    const a = subscribeUsers(setPlayers);
    const b = subscribeBooths(setBooths);
    const c = subscribeEventConfig(setConfig);
    return () => {
      a();
      b();
      c();
    };
  }, [ready]);

  if (!configured) return <FirebaseMissing />;

  if (error) {
    return (
      <AppShell title="Admin" backHref="/" wide>
        <Panel>
          <p className="text-sm text-secondary-deep">{error}</p>
        </Panel>
      </AppShell>
    );
  }

  if (!ready) {
    return (
      <AppShell title="Admin Control" subtitle="Đang tải dashboard..." backHref="/" wide />
    );
  }

  return (
    <AppShell
      title="Admin Control"
      subtitle="Realtime dashboard · countdown · đổi quà"
      backHref="/"
      wide
    >
      <div className="space-y-6">
        <AdminDashboard players={players} booths={booths} config={config} />
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <PlayerTable players={players} />
          </div>
          <div className="lg:col-span-4">
            <PrizeFeed players={players} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
