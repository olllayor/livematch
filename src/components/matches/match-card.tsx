import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { StatusChip } from "@/components/ui/status-chip";
import type { EnrichedMatchCard } from "@/lib/football/types";

type MatchCardProps = {
  match: EnrichedMatchCard;
};

export function MatchCard({ match }: MatchCardProps) {
  const tournamentImage = match.league?.emblemUrl ?? match.posterUrl;

  return (
    <Link
      href={`/football/match/${match.matchId}`}
      className="group block rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--soft-shadow)] hover:border-[var(--accent-border)] hover:shadow-[0_16px_28px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {tournamentImage ? (
              <Image
                src={tournamentImage}
                alt={`${match.league?.name ?? "Tournament"} image`}
                width={32}
                height={32}
                className="h-8 w-8 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] object-cover"
              />
            ) : null}
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {match.league?.name ?? "Match hub"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <EntityAvatar
              name={match.teams.home.name}
              imageUrl={match.teams.home.badgeUrl}
              size="sm"
              alt={`${match.teams.home.name} crest`}
            />
            <EntityAvatar
              name={match.teams.away.name}
              imageUrl={match.teams.away.badgeUrl}
              size="sm"
              alt={`${match.teams.away.name} crest`}
            />
          </div>
          <h3 className="text-xl font-semibold text-[var(--paper)]">
            {match.teams.home.name}
            <span className="mx-2 text-[var(--muted)]">vs</span>
            {match.teams.away.name}
          </h3>
        </div>
        <StatusChip status={match.status} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-[var(--paper)]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
          <span className="block text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
            Kickoff
          </span>
          <span className="mt-1 block font-medium">
            {format(new Date(match.kickoffAt), "EEE, MMM d · HH:mm")}
          </span>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
          <span className="block text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
            Score
          </span>
          <span className="mt-1 block font-medium">
            {match.score
              ? `${match.score.home ?? "–"} : ${match.score.away ?? "–"}`
              : "Not started"}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
          {match.hasStream
            ? `${match.sourceCount} source${match.sourceCount === 1 ? "" : "s"}`
            : "Details only"}
        </span>
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--signal)]">
          {match.hasStream ? "Watch" : "Open"}
          <span className="transition group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}
