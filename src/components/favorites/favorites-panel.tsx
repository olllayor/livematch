"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { SurfaceCard } from "@/components/ui/surface-card";
import { matchFixtureAgainstFavorites, matchLeagueScoreItemAgainstFavorites } from "@/lib/favorites/matching";
import { useFavorites } from "@/lib/favorites/selectors";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { EnrichedMatchCard, LeagueScoreItem } from "@/lib/football/types";
import { formatMatchDate } from "@/lib/formatting/date";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchFixturesState(): Promise<QueryState<EnrichedMatchCard[]>> {
  return unwrapApiResponse(
    await fetchApi<EnrichedMatchCard[]>("/api/football/fixtures"),
  );
}

function FavoriteFixtureList({
  fixtures,
  emptyLabel,
}: {
  fixtures: Array<
    | EnrichedMatchCard
    | LeagueScoreItem
  >;
  emptyLabel: string;
}) {
  if (fixtures.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] px-4 py-5 text-sm text-[var(--muted)]">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {fixtures.map((fixture) => {
        const homeTeam = "teams" in fixture ? fixture.teams.home : fixture.homeTeam;
        const awayTeam = "teams" in fixture ? fixture.teams.away : fixture.awayTeam;
        const matchId = "matchId" in fixture ? fixture.matchId : fixture.sportsrcMatchId;
        const leagueName =
          ("league" in fixture && fixture.league?.name) || "Football";

        return (
          <Link
            key={"matchId" in fixture ? fixture.matchId : fixture.scoreMatchId}
            href={matchId ? `/football/match/${matchId}` : "/football/live"}
            className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 hover:border-[var(--accent-border)]"
          >
            <span className="flex min-w-0 items-center gap-2">
              <EntityAvatar
                name={homeTeam.name}
                imageUrl={homeTeam.badgeUrl}
                size="sm"
              />
              <EntityAvatar
                name={awayTeam.name}
                imageUrl={awayTeam.badgeUrl}
                size="sm"
              />
              <span className="min-w-0">
                <span className="block truncate font-medium text-[var(--paper)]">
                  {`${homeTeam.name} vs ${awayTeam.name}`}
                </span>
                <span className="block truncate text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                  {leagueName}
                </span>
              </span>
            </span>
            <span className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {formatMatchDate(fixture.kickoffAt)}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function FavoritesPanel({
  initialLiveMatches,
}: {
  initialLiveMatches: LeagueScoreItem[];
}) {
  const { hydrated, snapshot } = useFavorites();
  const favoriteCompetitions = Object.values(snapshot.competitions);
  const favoriteClubs = Object.values(snapshot.clubs);
  const hasFavorites = favoriteCompetitions.length > 0 || favoriteClubs.length > 0;

  const fixturesQuery = useQuery({
    queryKey: ["football-favorite-fixtures"],
    queryFn: fetchFixturesState,
    enabled: hasFavorites,
  });

  const liveMatches = initialLiveMatches
    .filter((item) => matchLeagueScoreItemAgainstFavorites(item, snapshot))
    .slice(0, 6);
  const upcomingFixtures =
    fixturesQuery.data?.data
      .filter((fixture) => fixture.status !== "FINISHED")
      .filter((fixture) => matchFixtureAgainstFavorites(fixture, snapshot))
      .filter(
        (fixture) =>
          !liveMatches.some((liveMatch) => liveMatch.sportsrcMatchId === fixture.matchId),
      )
      .slice(0, 6) ?? [];

  return (
    <SurfaceCard className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
            Favorites
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-[var(--paper)]">
            Follow your board
          </h2>
        </div>
        <p className="max-w-lg text-sm leading-6 text-[var(--muted-ink)]">
          {hydrated && hasFavorites
            ? "Your saved leagues and clubs stay on this device and shape the matches shown here."
            : "Star leagues or clubs to build your watchlist."}
        </p>
      </div>

      {hasFavorites ? (
        <>
          <div className="flex flex-wrap gap-2">
            {favoriteCompetitions.map((competition) => (
              <span
                key={competition.key}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)]"
              >
                <EntityAvatar
                  name={competition.name}
                  imageUrl={competition.emblemUrl}
                  size="sm"
                />
                {competition.name}
              </span>
            ))}
            {favoriteClubs.map((club) => (
              <span
                key={club.key}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)]"
              >
                <EntityAvatar
                  name={club.name}
                  imageUrl={club.badgeUrl}
                  size="sm"
                />
                {club.name}
              </span>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                Live favorites
              </p>
              <FavoriteFixtureList
                fixtures={liveMatches}
                emptyLabel="No live matches involve your favorites right now."
              />
            </div>
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                Next up
              </p>
              <FavoriteFixtureList
                fixtures={upcomingFixtures}
                emptyLabel="No upcoming fixtures from your saved favorites are available yet."
              />
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] px-4 py-6 text-sm text-[var(--muted)]">
          Star leagues or clubs to build your watchlist.
        </div>
      )}
    </SurfaceCard>
  );
}
