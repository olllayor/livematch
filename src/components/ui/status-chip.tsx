import type { MatchStatus } from "@/lib/football/types";

function statusLabel(status: MatchStatus) {
  return status.replace("_", " ");
}

function statusClass(status: MatchStatus) {
  if (status === "LIVE") {
    return "border-[var(--status-live-border)] bg-[var(--status-live-bg)] text-[var(--status-live-text)]";
  }

  if (status === "FINISHED") {
    return "border-[var(--status-finished-border)] bg-[var(--status-finished-bg)] text-[var(--status-finished-text)]";
  }

  if (status === "UPCOMING") {
    return "border-[var(--status-upcoming-border)] bg-[var(--status-upcoming-bg)] text-[var(--status-upcoming-text)]";
  }

  return "border-[var(--status-unknown-border)] bg-[var(--status-unknown-bg)] text-[var(--status-unknown-text)]";
}

export function StatusChip({ status }: { status: MatchStatus }) {
  return (
    <span
      className={`inline-flex min-h-8 items-center rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.16em] ${statusClass(status)}`}
    >
      {statusLabel(status)}
    </span>
  );
}
