import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center gap-6 rounded-[2.5rem] border border-white/10 bg-[rgba(15,23,21,0.82)] p-8">
      <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--signal)]">
        404 / Match desk miss
      </p>
      <h1 className="font-display text-5xl text-[var(--paper)]">
        The requested football page is no longer on the board.
      </h1>
      <p className="max-w-xl text-base leading-7 text-[var(--muted)]">
        SportSRC can clear finished match details after completion. Head back to the
        live desk or league index to open an active route.
      </p>
      <Link
        href="/football"
        className="rounded-full bg-[var(--signal)] px-5 py-3 text-xs font-bold uppercase tracking-[0.28em] text-[var(--ink)]"
      >
        Return to football desk
      </Link>
    </div>
  );
}
