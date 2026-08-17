"use client";

import Link from "next/link";
import { AppShell } from "./AppShell";

export function FirebaseMissing() {
  return (
    <AppShell title="Chưa cấu hình Firebase" backHref="/">
      <div className="panel-glass rounded-3xl p-5 text-sm leading-6">
        <p>
          Demo cần file <code className="font-mono">.env.local</code> với các biến{" "}
          <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code>.
        </p>
        <p className="mt-3">
          Copy từ <code className="font-mono">.env.example</code>, điền config Web App,
          rồi chạy lại <code className="font-mono">npm run dev</code>.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-accent text-primary-soft"
        >
          Về trang chủ
        </Link>
      </div>
    </AppShell>
  );
}
