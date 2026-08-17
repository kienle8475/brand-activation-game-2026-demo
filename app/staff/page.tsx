"use client";

import { useCallback, useEffect, useState } from "react";
import { BoothPicker } from "@/components/staff/BoothPicker";
import { QrScanner } from "@/components/staff/QrScanner";
import { AppShell } from "@/components/ui/AppShell";
import { Button } from "@/components/ui/Button";
import { FirebaseMissing } from "@/components/ui/FirebaseMissing";
import { Panel } from "@/components/ui/Panel";
import { subscribeBooths } from "@/lib/firestore";
import { useEventBootstrap } from "@/lib/useEventBootstrap";
import { useStoredStaffBooth } from "@/lib/useSession";
import type { Booth, CheckinRecord } from "@/lib/types";

export default function StaffPage() {
  const { configured, ready, error } = useEventBootstrap();
  const [booths, setBooths] = useState<Booth[]>([]);
  const { boothId, setBoothId, clearBoothId } = useStoredStaffBooth();
  const [history, setHistory] = useState<CheckinRecord[]>([]);

  useEffect(() => {
    if (!ready) return;
    return subscribeBooths(setBooths);
  }, [ready]);

  const onHistory = useCallback((row: CheckinRecord) => {
    setHistory((prev) => [row, ...prev].slice(0, 12));
  }, []);

  if (!configured) return <FirebaseMissing />;

  if (error) {
    return (
      <AppShell title="Staff" backHref="/">
        <Panel>
          <p className="text-sm text-secondary-deep">{error}</p>
        </Panel>
      </AppShell>
    );
  }

  if (!ready) {
    return <AppShell title="Staff Booth" subtitle="Đang tải..." backHref="/" />;
  }

  const booth = booths.find((b) => b.boothId === boothId);

  if (!boothId) {
    return (
      <AppShell title="Staff Booth" subtitle="Chọn gian hàng đang trực" backHref="/">
        <BoothPicker booths={booths} onSelect={setBoothId} />
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`Booth ${boothId}`}
      subtitle={booth ? `${booth.name} · ${booth.location}` : "Camera scan QR HSSV"}
      backHref="/"
      action={
        <button
          type="button"
          className="text-xs text-primary-soft underline"
          onClick={() => {
            clearBoothId();
          }}
        >
          Đổi booth
        </button>
      }
    >
      <QrScanner boothId={boothId} onHistory={onHistory} />
      <Panel className="mt-4">
        <h2 className="font-display text-lg">Lịch sử quét gần nhất</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {history.map((row) => (
            <li key={row.id} className="flex justify-between rounded-xl bg-primary-soft/70 px-3 py-2">
              <span>
                {row.playerName} · {row.mssv}
              </span>
              <span className="text-xs text-accent/70">
                {new Date(row.scannedAtMs).toLocaleTimeString("vi-VN")}
              </span>
            </li>
          ))}
          {!history.length && (
            <li className="text-accent/70">Chưa có lượt quét trên thiết bị này.</li>
          )}
        </ul>
      </Panel>
      <Button
        className="mt-4"
        variant="ghost"
        type="button"
        onClick={() => {
          clearBoothId();
        }}
      >
        Chọn lại booth
      </Button>
    </AppShell>
  );
}
