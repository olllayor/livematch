import { format } from "date-fns";
import Link from "next/link";

import type { EnrichedMatchCard } from "@/lib/football/types";

type MatchCardProps = {
  match: EnrichedMatchCard;
};

export function MatchCard({ match }: MatchCardProps) {
  return (
    <Link
      href={`/football/match/${match.matchId}`}
      className="group block rounded-[2rem] border border-white/10 bg-[rgba(15,23,21,0.72)] p-5 transition hover:-translate-y-1 hover:border-[var(--signal)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.24)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
            {match.league?.name ?? "Match hub"}
          </p>
          <h3 className="mt-3 font-display text-2xl text-[var(--paper)]">
            {match.teams.home.name}
            <span className="mx-2 text-[var(--signal)]">vs</span>
            {match.teams.away.name}
          </h3>
        </div>
        <div className="rounded-full border border-[var(--line)] px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-[var(--paper)]">
          {match.status}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 text-sm text-[var(--paper)]">
        <div className="rounded-3xl border border-white/8 bg-black/10 p-4">
          <span className="block text-[10px] uppercase tracking-[0.3em] text-[var(--muted)]">
            Kickoff
          </span>
          <span className="mt-2 block font-medium">
            {format(new Date(match.kickoffAt), "EEE, MMM d · HH:mm")}
          </span>
        </div>
        <div className="rounded-3xl border border-white/8 bg-black/10 p-4">
          <span className="block text-[10px] uppercase tracking-[0.3em] text-[var(--muted)]">
            Scoreline
          </span>
          <span className="mt-2 block font-medium">
            {match.score
              ? `${match.score.home ?? "–"} : ${match.score.away ?? "–"}`
              : "Awaiting live score"}
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <span className="text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
          {match.hasStream
            ? `${match.sourceCount} stream sources`
            : "Player resolved on match page"}
        </span>
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-[var(--signal)]">
          {match.hasStream ? "Watch live" : "Open match page"}
          <span className="transition group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}
