"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Image from "next/image";

import { MatchGrid } from "@/components/matches/match-grid";
import { StreamPlayer } from "@/components/player/stream-player";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { StatusChip } from "@/components/ui/status-chip";
import { StatusNotice } from "@/components/ui/status-notice";
import { SurfaceCard } from "@/components/ui/surface-card";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { MatchPayload } from "@/lib/football/types";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchMatchState(matchId: string): Promise<QueryState<MatchPayload>> {
  return unwrapApiResponse(
    await fetchApi<MatchPayload>(`/api/football/matches/${matchId}`),
  );
}

export function MatchDetailShell({
  matchId,
  initialData,
  initialMeta,
}: {
  matchId: string;
  initialData: MatchPayload;
  initialMeta: ApiMeta;
}) {
  const query = useQuery({
    queryKey: ["match-detail", matchId],
    queryFn: () => fetchMatchState(matchId),
    initialData: {
      data: initialData,
      meta: initialMeta,
    },
    refetchInterval: 60_000,
  });

  const state = query.data;
  const payload = state.data;
  const { match, scoreContext, relatedMatches } = payload;

  return (
    <div className="space-y-8">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <SurfaceCard className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              Match page
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-3xl font-semibold text-[var(--paper)] md:text-4xl">
                {match.title}
              </h1>
              <StatusChip status={match.status} />
            </div>
            <div className="flex items-center gap-2">
              <EntityAvatar
                name={match.teams.home.name}
                imageUrl={match.teams.home.badgeUrl}
                alt={`${match.teams.home.name} crest`}
                size="sm"
              />
              <EntityAvatar
                name={match.teams.away.name}
                imageUrl={match.teams.away.badgeUrl}
                alt={`${match.teams.away.name} crest`}
                size="sm"
              />
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-[var(--muted-ink)]">
              <span>{format(new Date(match.kickoffAt), "EEE, MMM d · HH:mm")}</span>
              <span>{match.league?.name ?? "Football feed"}</span>
            </div>
          </SurfaceCard>
          <StreamPlayer match={match} />
        </div>

        <aside className="space-y-5">
          <SurfaceCard className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              Score context
            </p>
            <h2 className="text-3xl font-semibold text-[var(--paper)]">
              {scoreContext
                ? `${scoreContext.score.home ?? "–"} : ${scoreContext.score.away ?? "–"}`
                : "Awaiting linked score"}
            </h2>
            <div className="flex items-center gap-2">
              {scoreContext?.tournamentImageUrl ? (
                <Image
                  src={scoreContext.tournamentImageUrl}
                  alt={`${scoreContext.league.name} image`}
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-xl border border-[var(--border)] object-cover"
                />
              ) : null}
              <p className="text-sm text-[var(--muted-ink)]">
                {scoreContext
                  ? `Linked from ${scoreContext.league.name}. Referee: ${scoreContext.referee ?? "TBC"}.`
                  : "This match page remains available even when score-feed reconciliation cannot safely link this fixture."}
              </p>
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              Legal note
            </p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-ink)]">
              {match.disclaimer}
            </p>
          </SurfaceCard>
        </aside>
      </section>

      <MatchGrid
        matches={relatedMatches}
        eyebrow="Around this kickoff window"
        title="Related watch pages"
      />
    </div>
  );
}
