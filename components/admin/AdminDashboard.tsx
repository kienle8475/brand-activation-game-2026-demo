"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { TOTAL_BOOTHS } from "@/lib/booths";
import { playersToCsv, updateEventConfig } from "@/lib/firestore";
import type { Booth, EventConfig, Player } from "@/lib/types";

function toLocalInput(ms: number | null) {
  if (!ms) return "";
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminDashboard({
  players,
  booths,
  config,
}: {
  players: Player[];
  booths: Booth[];
  config: EventConfig;
}) {
  const [draftTime, setDraftTime] = useState<string | null>(null);
  const [draftNotification, setDraftNotification] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const timeValue = draftTime ?? toLocalInput(config.arenaOpenTimeMs);
  const notification = draftNotification ?? config.globalNotification;

  const stats = useMemo(() => {
    const completed = players.filter((p) => p.completedBooths.length >= TOTAL_BOOTHS).length;
    const redeemed = players.filter((p) => p.status === "REDEEMED").length;
    const photos = players.filter((p) => p.hallPhotoUrl).length;
    return {
      total: players.length,
      completed,
      redeemed,
      photos,
      inProgress: players.length - completed,
    };
  }, [players]);

  async function saveConfig(patch: Parameters<typeof updateEventConfig>[0]) {
    setSaving(true);
    try {
      await updateEventConfig(patch);
      setDraftTime(null);
      setDraftNotification(null);
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    const csv = playersToCsv(players);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hssv-event-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          ["Tổng HSSV", stats.total],
          ["Đang chơi", stats.inProgress],
          ["Xong 9 booth", stats.completed],
          ["Ảnh hội trường", stats.photos],
          ["Đã đổi quà", stats.redeemed],
        ].map(([label, value]) => (
          <Panel key={String(label)} className="py-4">
            <p className="text-xs uppercase tracking-widest text-accent/70">{label}</p>
            <p className="font-display mt-1 text-3xl text-accent">{value}</p>
          </Panel>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="font-display text-lg">Cấu hình Đấu trường</h2>
          <label className="mt-3 block text-sm">
            Thời gian mở cửa
            <input
              type="datetime-local"
              className="mt-1 w-full rounded-2xl border border-primary/50 bg-primary-soft px-3 py-3"
              value={timeValue}
              onChange={(e) => setDraftTime(e.target.value)}
            />
          </label>
          <label className="mt-3 block text-sm">
            Thông báo toàn sự kiện
            <textarea
              className="mt-1 min-h-20 w-full rounded-2xl border border-primary/50 bg-primary-soft px-3 py-3"
              value={notification}
              onChange={(e) => setDraftNotification(e.target.value)}
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              disabled={saving || !timeValue}
              onClick={() =>
                saveConfig({
                  arenaOpenTimeMs: new Date(timeValue).getTime(),
                  globalNotification: notification,
                })
              }
            >
              Lưu thời gian
            </Button>
            <Button
              type="button"
              variant={config.isArenaActive ? "secondary" : "primary"}
              disabled={saving}
              onClick={() => saveConfig({ isArenaActive: !config.isArenaActive })}
            >
              {config.isArenaActive ? "Tắt trigger" : "Mở toàn màn hình"}
            </Button>
          </div>
          <Button className="mt-3" variant="ghost" type="button" onClick={exportCsv}>
            Xuất CSV danh sách HSSV
          </Button>
        </Panel>

        <Panel>
          <h2 className="font-display text-lg">Tỷ lệ check-in từng booth</h2>
          <div className="mt-3 space-y-2">
            {booths.map((booth) => (
              <div key={booth.boothId} className="text-sm">
                <div className="flex justify-between">
                  <span>
                    {booth.boothId}. {booth.name}
                  </span>
                  <span>{booth.totalCheckins}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-main-soft">
                  <div
                    className="h-full bg-secondary"
                    style={{
                      width: `${Math.min(100, stats.total ? (booth.totalCheckins / stats.total) * 100 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
