"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";

import { AdSlot } from "@/components/ads/ad-slot";
import { ScoreList } from "@/components/leagues/score-list";
import { MatchGrid } from "@/components/matches/match-grid";
import { AffiliateCTA } from "@/components/monetization/affiliate-cta";
import { FixtureSearch } from "@/components/search/fixture-search";
import { StatusNotice } from "@/components/ui/status-notice";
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
    <div className="space-y-10">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="overflow-hidden rounded-[2.6rem] border border-white/10 bg-[linear-gradient(135deg,rgba(249,242,228,0.09),rgba(15,23,21,0.96))] p-6 shadow-[0_35px_90px_rgba(0,0,0,0.25)] md:p-8">
          <p className="text-[11px] uppercase tracking-[0.38em] text-[var(--signal)]">
            Matchday Command Deck
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-none text-[var(--paper)] md:text-7xl">
            Football streaming pages with live score context and league-wide pulse.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">
            LiveMatch Relay fronts SportSRC with a typed match desk: watch pages,
            scoreboards, and league tables in one football-first surface.
          </p>

          {featuredMatch ? (
            <div className="mt-8 rounded-[2rem] border border-white/10 bg-black/15 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--muted)]">
                    Featured match hub
                  </p>
                  <h2 className="mt-3 font-display text-4xl text-[var(--paper)]">
                    {featuredMatch.title}
                  </h2>
                </div>
                <span className="rounded-full border border-[var(--line)] px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-[var(--paper)]">
                  {featuredMatch.status}
                </span>
              </div>
              <div className="mt-5 flex flex-wrap gap-6 text-sm text-[var(--paper)]">
                <span>
                  {format(new Date(featuredMatch.kickoffAt), "EEE, MMM d · HH:mm")}
                </span>
                <span>
                  {featuredMatch.score
                    ? `${featuredMatch.score.home ?? "–"} : ${featuredMatch.score.away ?? "–"}`
                    : "Awaiting score sync"}
                </span>
                <span>{featuredMatch.league?.name ?? "Football"}</span>
              </div>
              <Link
                href={`/football/match/${featuredMatch.matchId}`}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--signal)] px-5 py-3 text-xs font-bold uppercase tracking-[0.28em] text-[var(--ink)]"
              >
                {featuredMatch.hasStream ? "Watch live" : "Open match page"} →
              </Link>
            </div>
          ) : null}
        </div>

        <div className="space-y-6">
          <FixtureSearch fixtures={payload.searchFixtures} />
          <AdSlot slotId="scoreboard-top" />
        </div>
      </section>

      <section id="league-index" className="rounded-[2rem] border border-white/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
              League index
            </p>
            <h2 className="mt-2 font-display text-4xl text-[var(--paper)]">
              Follow the whole board
            </h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-[var(--muted)]">
            Every football league exposed by SportSRC gets its own standings and
            score route in this MVP.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {payload.leagues.map((league) => (
            <Link
              key={league.code}
              href={`/football/league/${league.code}`}
              className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-[var(--paper)] transition hover:border-[var(--signal)]"
            >
              {league.name}
            </Link>
          ))}
        </div>
      </section>

      <ScoreList
        items={payload.liveMatches}
        title="Live now"
        emptyLabel="No live matches are published right now. Upcoming match hubs stay available below."
      />

      <div id="editorial-rail" className="grid gap-6 xl:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-6">
          <AffiliateCTA cardId="betting-tools" />
          <AdSlot slotId="match-sidebar" />
        </div>
        <div className="space-y-10">
          <MatchGrid
            matches={payload.popularMatches}
            eyebrow="Crowd pull"
            title="Popular fixtures"
          />
          <MatchGrid
            matches={payload.upcomingMatches}
            eyebrow="Queue"
            title="Upcoming watch pages"
          />
        </div>
      </div>
    </div>
  );
}
