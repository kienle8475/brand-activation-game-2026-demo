"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function AppShell({
  children,
  title,
  subtitle,
  backHref,
  action,
  wide = false,
}: {
  children?: ReactNode;
  title?: string;
  subtitle?: string;
  backHref?: string;
  action?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="relative min-h-dvh text-accent">
      <div className="pointer-events-none fixed inset-0 -z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/myths-background.webp"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-main/72" />
        <div className="absolute inset-0 bg-gradient-to-b from-accent/25 via-main-soft/35 to-main" />
      </div>

      <div
        className={`mx-auto flex min-h-dvh w-full flex-col pb-10 pt-5 ${
          wide ? "max-w-7xl px-6 lg:px-8" : "max-w-lg px-4"
        }`}
      >
        {(title || backHref) && (
          <header className="mb-5 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {/* {backHref && (
                <Link
                  href={backHref}
                  className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft/80 text-accent glow-primary"
                  aria-label="Quay lại"
                >
                  <ArrowLeft size={18} />
                </Link>
              )} */}
              <div>
                {title && (
                  <h1
                    className={`font-display font-semibold tracking-wide text-primary-soft ${
                      wide ? "text-2xl lg:text-3xl" : "text-xl"
                    }`}
                  >
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="mt-1 text-sm text-primary-soft/80">{subtitle}</p>
                )}
              </div>
            </div>
            {action}
          </header>
        )}
        {children}
      </div>
    </div>
  );
}
