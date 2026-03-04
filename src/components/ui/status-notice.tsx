export function StatusNotice({
  stale,
  degraded,
  errorMessage,
}: {
  stale: boolean;
  degraded: boolean;
  errorMessage?: string | null;
}) {
  if (!stale && !degraded && !errorMessage) {
    return null;
  }

  return (
    <div className="rounded-[1.5rem] border border-[var(--line)] bg-[rgba(195,255,76,0.1)] px-4 py-3 text-sm text-[var(--paper)]">
      {errorMessage
        ? errorMessage
        : stale
          ? "Showing the last successful SportSRC snapshot while the upstream feed recovers."
          : "Some upstream league feeds are delayed. Available data is still being rendered."}
    </div>
  );
}
