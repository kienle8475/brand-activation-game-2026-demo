import type { ReactNode } from "react";

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`panel-glass rounded-3xl p-5 shadow-lg ${className}`}>
      {children}
    </div>
  );
}
