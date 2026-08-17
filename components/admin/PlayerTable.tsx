"use client";

import { Panel } from "@/components/ui/Panel";
import type { Player } from "@/lib/types";

function formatTime(ms: number) {
  if (!ms) return "—";
  return new Date(ms).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
  });
}

export function PlayerTable({ players }: { players: Player[] }) {
  return (
    <Panel className="h-full">
      <h2 className="font-display text-lg">Danh sách HSSV</h2>
      <div className="mt-3 max-h-[70vh] overflow-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="sticky top-0 bg-primary-soft/95 text-xs uppercase tracking-wider text-accent/70">
            <tr>
              <th className="pb-2 pr-3">MSSV</th>
              <th className="pb-2 pr-3">Tên</th>
              <th className="pb-2 pr-3">Booth</th>
              <th className="pb-2 pr-3">Ảnh</th>
              <th className="pb-2 pr-3">Status</th>
              <th className="pb-2">Cập nhật</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.mssv} className="border-t border-main/40">
                <td className="py-2.5 pr-3 font-mono text-xs">{p.mssv}</td>
                <td className="py-2.5 pr-3">{p.name}</td>
                <td className="py-2.5 pr-3">{p.completedBooths.length}/9</td>
                <td className="py-2.5 pr-3 text-xs">
                  {p.hallPhotoUrl ? "Có" : "—"}
                </td>
                <td className="py-2.5 pr-3 text-xs">{p.status}</td>
                <td className="py-2.5 text-xs text-accent/80">{formatTime(p.updatedAtMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!players.length && (
          <p className="py-4 text-sm text-accent/70">Chưa có HSSV đăng ký.</p>
        )}
      </div>
    </Panel>
  );
}
