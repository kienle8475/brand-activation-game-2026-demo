"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "accent" | "primary" | "secondary" | "ghost";

const variants: Record<Variant, string> = {
  accent:
    "bg-accent text-primary-soft shadow-[0_8px_24px_rgba(112,81,145,0.35)]",
  primary: "bg-primary text-accent",
  secondary: "bg-secondary text-primary-soft",
  ghost: "bg-primary-soft/70 text-accent",
};

export function Button({
  children,
  variant = "accent",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
}) {
  return (
    <button
      className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold tracking-wide transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
