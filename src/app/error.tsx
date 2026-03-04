"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center gap-6 rounded-[2.5rem] border border-white/10 bg-[rgba(15,23,21,0.82)] p-8">
      <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--alert)]">
        Upstream interruption
      </p>
      <h1 className="font-display text-5xl text-[var(--paper)]">
        SportSRC did not return a clean response.
      </h1>
      <p className="max-w-xl text-base leading-7 text-[var(--muted)]">
        {error.message ||
          "The feed is temporarily degraded. Retry shortly to pick up the next successful snapshot."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full bg-[var(--signal)] px-5 py-3 text-xs font-bold uppercase tracking-[0.28em] text-[var(--ink)]"
      >
        Retry page
      </button>
    </div>
  );
}
