import Link from "next/link";
import { Gamepad2, LayoutDashboard, ScanLine } from "lucide-react";

const portals = [
  {
    href: "/player",
    title: "Player / HSSV",
    desc: "Đăng ký, bản đồ 9 booth, QR cá nhân, đấu trường & đổi quà.",
    icon: Gamepad2,
  },
  {
    href: "/staff",
    title: "Staff Booth",
    desc: "Chọn booth, quét QR HSSV, xác nhận hoàn thành thử thách.",
    icon: ScanLine,
  },
  {
    href: "/admin",
    title: "Admin Control",
    desc: "Dashboard realtime, countdown, duyệt ảnh và xuất báo cáo.",
    icon: LayoutDashboard,
  },
];

export default function HomePage() {
  return (
    <div className="relative min-h-dvh">
      <div className="pointer-events-none fixed inset-0 -z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/myths-background.webp" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-main/75" />
        <div className="absolute inset-0 bg-gradient-to-b from-accent/30 via-transparent to-main" />
      </div>

      <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-4 py-10">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.35em] text-primary">
          Campus Event 2026
        </p>
        <h1 className="font-display mt-3 text-center text-4xl leading-tight text-primary-soft">
          Web Game Event
          <span className="mt-1 block text-2xl text-primary">Activation HSSV</span>
        </h1>

        <div className="mt-8 space-y-3">
          {portals.map((portal) => (
            <Link
              key={portal.href}
              href={portal.href}
              className="panel-glass flex items-center gap-4 rounded-3xl p-4 transition hover:glow-primary"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                <portal.icon size={22} />
              </span>
              <span>
                <span className="block font-semibold text-accent">{portal.title}</span>
                <span className="mt-1 block text-sm text-accent/70">{portal.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
