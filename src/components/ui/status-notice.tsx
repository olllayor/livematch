export function StatusNotice({
  stale,
  degraded,
  errorMessage,
  warnings,
}: {
  stale: boolean;
  degraded: boolean;
  errorMessage?: string | null;
  warnings?: string[];
}) {
  if (!stale && !degraded && !errorMessage && (!warnings || warnings.length === 0)) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted-ink)] shadow-[var(--soft-shadow)]">
      {errorMessage ? (
        errorMessage
      ) : stale ? (
        "Showing the last successful SportSRC snapshot while the upstream feed recovers."
      ) : degraded ? (
        "Some upstream league feeds are delayed. Available data is still being rendered."
      ) : (
        warnings?.[0]
      )}
    </div>
  );
}
