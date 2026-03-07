import Link from "next/link";

import { AdSlot } from "@/components/ads/ad-slot";
import { CompetitionChipRow } from "@/components/favorites/competition-chip-row";
import { FavoritesPanel } from "@/components/favorites/favorites-panel";
import { MatchGrid } from "@/components/matches/match-grid";
import { HomeLiveScoreList } from "@/components/matches/home-live-score-list";
import { AffiliateCTA } from "@/components/monetization/affiliate-cta";
import { FixtureSearch } from "@/components/search/fixture-search";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { StatusChip } from "@/components/ui/status-chip";
import { SurfaceCard } from "@/components/ui/surface-card";
import type { ApiMeta } from "@/lib/http/api-response";
import type { HomePayload } from "@/lib/football/types";
import { formatMatchDate } from "@/lib/formatting/date";

export function HomeDashboard({
  initialData,
  initialMeta,
}: {
  initialData: HomePayload;
  initialMeta: ApiMeta;
}) {
  const payload = initialData;
  const featuredMatch = payload.featuredMatch;

  return (
    <div className="space-y-9">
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
                <span>{formatMatchDate(featuredMatch.kickoffAt)}</span>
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
          <CompetitionChipRow leagues={payload.leagues} />
        </SurfaceCard>
      </section>

      <FavoritesPanel initialLiveMatches={payload.liveMatches} />

      <HomeLiveScoreList
        initialItems={payload.liveMatches}
        initialMeta={initialMeta}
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
