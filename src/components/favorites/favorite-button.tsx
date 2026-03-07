"use client";

type FavoriteButtonProps = {
  active: boolean;
  hydrated: boolean;
  label: string;
  onToggle: () => void;
  className?: string;
};

export function FavoriteButton({
  active,
  hydrated,
  label,
  onToggle,
  className = "",
}: FavoriteButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onToggle}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border text-sm transition-colors hover:border-[var(--accent-border)] ${active ? "border-[var(--accent-border)] bg-[var(--accent-bg)] text-[var(--accent-fg)]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-ink)]"} ${!hydrated ? "opacity-70" : ""} ${className}`}
    >
      <span aria-hidden="true">{active ? "★" : "☆"}</span>
    </button>
  );
}
