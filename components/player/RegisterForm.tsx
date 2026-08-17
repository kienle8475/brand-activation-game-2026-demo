"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { registerPlayer } from "@/lib/firestore";
import { isValidMssv, normalizeMssv } from "@/lib/session";

export function RegisterForm({ onRegistered }: { onRegistered: (mssv: string) => void }) {
  const [mssv, setMssv] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidMssv(mssv)) {
      setError("MSSV gồm 5-20 ký tự chữ hoặc số.");
      return;
    }
    setLoading(true);
    try {
      const player = await registerPlayer({ mssv, name });
      onRegistered(player.mssv);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đăng ký được.");
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "mt-1 w-full rounded-2xl border border-primary/50 bg-primary-soft/80 px-4 py-3 text-sm outline-none focus:border-accent";

  return (
    <Panel>
      <h2 className="font-display text-lg text-accent">Đăng ký HSSV</h2>
      <p className="mt-1 text-sm text-accent/70">
        Nhập MSSV và họ tên để nhận mã QR cá nhân.
      </p>
      <form className="mt-5 space-y-4" onSubmit={onSubmit}>
        <label className="block text-sm font-medium">
          MSSV
          <input
            className={fieldClass}
            value={mssv}
            onChange={(e) => setMssv(normalizeMssv(e.target.value))}
            placeholder="VD: 21001234"
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Họ và tên
          <input
            className={fieldClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nguyễn Văn A"
            required
          />
        </label>
        {error && <p className="text-sm text-secondary-deep">{error}</p>}
        <Button type="submit" disabled={loading}>
          {loading ? "Đang tạo hồ sơ..." : "Bắt đầu hành trình"}
        </Button>
      </form>
    </Panel>
  );
}
