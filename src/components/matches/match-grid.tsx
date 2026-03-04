import type { EnrichedMatchCard } from "@/lib/football/types";
import { MatchCard } from "@/components/matches/match-card";

export function MatchGrid({
  matches,
  title,
  eyebrow,
}: {
  matches: EnrichedMatchCard[];
  title: string;
  eyebrow: string;
}) {
  if (matches.length === 0) {
    return null;
  }

  return (
    <section className="space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-3xl font-semibold text-[var(--paper)]">
          {title}
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((match) => (
          <MatchCard key={match.matchId} match={match} />
        ))}
      </div>
    </section>
  );
}
