import type { ReactNode } from "react";

export function SurfaceCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--soft-shadow)] ${className}`}
    >
      {children}
    </section>
  );
}
