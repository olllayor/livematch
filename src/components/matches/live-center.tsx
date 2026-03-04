"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { ScoreList } from "@/components/leagues/score-list";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { SurfaceCard } from "@/components/ui/surface-card";
import { StatusNotice } from "@/components/ui/status-notice";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { LivePayload } from "@/lib/football/types";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchLiveState(): Promise<QueryState<LivePayload>> {
  return unwrapApiResponse(await fetchApi<LivePayload>("/api/football/live"));
}

export function LiveCenter({
  initialData,
  initialMeta,
}: {
  initialData: LivePayload;
  initialMeta: ApiMeta;
}) {
  const query = useQuery({
    queryKey: ["football-live"],
    queryFn: fetchLiveState,
    initialData: {
      data: initialData,
      meta: initialMeta,
    },
    refetchInterval: 60_000,
  });

  const state = query.data;
  const payload = state.data;

  return (
    <div className="space-y-8">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <SurfaceCard className="space-y-4">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          Live control room
        </p>
        <h1 className="text-4xl font-semibold text-[var(--paper)] md:text-5xl">
          Live football, one clear feed.
        </h1>
        {payload.featuredMatch ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              Featured right now
            </p>
            <Link
              href={`/football/match/${payload.featuredMatch.matchId}`}
              className="mt-2 inline-flex items-center gap-3 text-base font-semibold text-[var(--paper)]"
            >
              <EntityAvatar
                name={payload.featuredMatch.teams.home.name}
                imageUrl={payload.featuredMatch.teams.home.badgeUrl}
                size="sm"
              />
              <EntityAvatar
                name={payload.featuredMatch.teams.away.name}
                imageUrl={payload.featuredMatch.teams.away.badgeUrl}
                size="sm"
              />
              <span>{payload.featuredMatch.title}</span>
            </Link>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {payload.leagues.map((league) => (
            <Link
              key={league.code}
              href={`/football/league/${league.code}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)] hover:border-[var(--accent-border)] hover:text-[var(--accent-fg)]"
            >
              <EntityAvatar
                name={league.name}
                imageUrl={league.emblemUrl}
                size="sm"
                alt={`${league.name} emblem`}
              />
              {league.code}
            </Link>
          ))}
        </div>
      </SurfaceCard>

      <ScoreList
        items={payload.liveMatches}
        title="Live matches"
        emptyLabel="SportSRC is not currently reporting any live football score feeds."
      />
    </div>
  );
}
