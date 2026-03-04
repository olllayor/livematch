"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";

import { AdSlot } from "@/components/ads/ad-slot";
import { ScoreList } from "@/components/leagues/score-list";
import { MatchGrid } from "@/components/matches/match-grid";
import { AffiliateCTA } from "@/components/monetization/affiliate-cta";
import { FixtureSearch } from "@/components/search/fixture-search";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { StatusChip } from "@/components/ui/status-chip";
import { StatusNotice } from "@/components/ui/status-notice";
import { SurfaceCard } from "@/components/ui/surface-card";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { HomePayload } from "@/lib/football/types";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchHomeState(): Promise<QueryState<HomePayload>> {
  return unwrapApiResponse(await fetchApi<HomePayload>("/api/football/home"));
}

export function HomeDashboard({
  initialData,
  initialMeta,
}: {
  initialData: HomePayload;
  initialMeta: ApiMeta;
}) {
  const query = useQuery({
    queryKey: ["football-home"],
    queryFn: fetchHomeState,
    initialData: {
      data: initialData,
      meta: initialMeta,
    },
    refetchInterval: 60_000,
  });

  const state = query.data;
  const payload = state.data;
  const featuredMatch = payload.featuredMatch;

  return (
    <div className="space-y-9">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <SurfaceCard className="space-y-5">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
            LiveMatch Home
          </p>
          <h1 className="max-w-4xl text-4xl font-semibold leading-tight text-[var(--paper)] md:text-5xl">
            Football streaming pages with live scores, tables, and fast match access.
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-[var(--muted-ink)]">
            Clean football-first dashboard backed by SportSRC feeds and typed
            server normalization.
          </p>

          {featuredMatch ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    Featured match
                  </p>
                  <h2 className="text-2xl font-semibold text-[var(--paper)]">
                    {featuredMatch.title}
                  </h2>
                  <div className="flex items-center gap-2">
                    <EntityAvatar
                      name={featuredMatch.teams.home.name}
                      imageUrl={featuredMatch.teams.home.badgeUrl}
                      size="sm"
                    />
                    <EntityAvatar
                      name={featuredMatch.teams.away.name}
                      imageUrl={featuredMatch.teams.away.badgeUrl}
                      size="sm"
                    />
                  </div>
                </div>
                <StatusChip status={featuredMatch.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-5 text-sm text-[var(--muted-ink)]">
                <span>
                  {format(new Date(featuredMatch.kickoffAt), "EEE, MMM d · HH:mm")}
                </span>
                <span>
                  {featuredMatch.score
                    ? `${featuredMatch.score.home ?? "–"} : ${featuredMatch.score.away ?? "–"}`
                    : "Awaiting score feed"}
                </span>
                <span>{featuredMatch.league?.name ?? "Football"}</span>
              </div>
              <Link
                href={`/football/match/${featuredMatch.matchId}`}
                className="mt-5 inline-flex min-h-11 items-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-bg)] px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-fg)]"
              >
                {featuredMatch.hasStream ? "Watch match" : "Open match page"}
              </Link>
            </div>
          ) : null}
        </SurfaceCard>

        <FixtureSearch fixtures={payload.searchFixtures} />
      </section>

      <section id="league-index">
        <SurfaceCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                League index
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-[var(--paper)]">
                Follow the whole board
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-6 text-[var(--muted-ink)]">
              Every supported football league has a dedicated table and score page.
            </p>
          </div>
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
                />
                {league.name}
              </Link>
            ))}
          </div>
        </SurfaceCard>
      </section>

      <ScoreList
        items={payload.liveMatches}
        title="Live now"
        emptyLabel="No live matches are published right now. Upcoming match hubs are available below."
      />

      <div className="space-y-10">
        <MatchGrid
          matches={payload.popularMatches}
          eyebrow="Popular right now"
          title="Popular fixtures"
        />
        <MatchGrid
          matches={payload.upcomingMatches}
          eyebrow="Up next"
          title="Upcoming watch pages"
        />
      </div>

      <section id="editorial-rail" className="grid gap-5 md:grid-cols-3">
        <AffiliateCTA cardId="betting-tools" />
        <AffiliateCTA cardId="kit-store" />
        <AdSlot slotId="scoreboard-top" />
      </section>
    </div>
  );
}
