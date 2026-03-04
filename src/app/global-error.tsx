"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-[var(--obsidian)] text-[var(--paper)]">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-start justify-center gap-6 px-4">
          <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--alert)]">
            Global render error
          </p>
          <h1 className="font-display text-5xl text-[var(--paper)]">
            The application hit an unexpected rendering failure.
          </h1>
          <p className="max-w-xl text-base leading-7 text-[var(--muted)]">
            {error.message ||
              "A React rendering error occurred before the match desk could hydrate."}
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[var(--signal)] px-5 py-3 text-xs font-bold uppercase tracking-[0.28em] text-[var(--ink)]"
          >
            Retry app
          </button>
        </div>
      </body>
    </html>
  );
}
