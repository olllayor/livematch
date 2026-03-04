import "server-only";

import pLimit from "p-limit";

import {
  getFootballLeagueTable,
  getFootballLeagues,
  getFootballMatchDetail,
  getFootballMatches,
} from "@/lib/sportsrc/client";
import {
  normalizeFixture,
  normalizeLeagueSummaryFromTable,
  normalizeLeagueTable,
  normalizeMatchDetail,
} from "@/lib/sportsrc/normalizers";
import {
  aggregateLeagueScores,
} from "@/lib/football/aggregate-live";
import {
  sanitizeMultiviewMatchIds,
} from "@/lib/football/multiview";
import {
  getIdentityDirectory,
  resolveTeamBadgeForName,
  resolveTournamentImageUrl,
  type IdentityDirectory,
} from "@/lib/football/identity-directory";
import { buildFallbackLiveMatches } from "@/lib/football/live-fallback";
import type {
  EnrichedMatchCard,
  HomePayload,
  LeagueScoreItem,
  LeagueScoresPayload,
  LeagueSummary,
  LeagueTablePayload,
  LivePayload,
  MatchPayload,
  MultiviewPayload,
} from "@/lib/football/types";
import { buildMeta, type ServiceResult } from "@/lib/http/api-response";
import { AppError, toAppError } from "@/lib/http/errors";

type CacheEntry<T> = {
  data: T;
  upstreamLastUpdated?: string;
  updatedAt: string;
};

const memoryCache = new Map<string, CacheEntry<unknown>>();

type LoaderResult<T> = {
  data: T;
  degraded?: boolean;
  upstreamLastUpdated?: string;
};

async function withMemoryFallback<T>(
  key: string,
  loader: () => Promise<LoaderResult<T>>,
): Promise<ServiceResult<T>> {
  try {
    const result = await loader();
    const updatedAt = new Date().toISOString();

    memoryCache.set(key, {
      data: result.data,
      upstreamLastUpdated: result.upstreamLastUpdated,
      updatedAt,
    });

    return {
      data: result.data,
      meta: buildMeta({
        degraded: result.degraded ?? false,
        stale: false,
        upstreamLastUpdated: result.upstreamLastUpdated,
      }),
    };
  } catch (error) {
    const appError = toAppError(error);

    if (appError.code === "NOT_FOUND") {
      throw appError;
    }

    const cached = memoryCache.get(key) as CacheEntry<T> | undefined;

    if (!cached) {
      throw appError;
    }

    return {
      data: cached.data,
      meta: buildMeta({
        stale: true,
        degraded: true,
        upstreamLastUpdated: cached.upstreamLastUpdated,
      }),
    };
  }
}

function normalizeLeagueDirectory(
  leagues: Awaited<ReturnType<typeof getFootballLeagues>>,
  identityDirectory?: IdentityDirectory,
): LeagueSummary[] {
  return leagues.map((league) => ({
    code: league.id,
    name: identityDirectory?.leaguesByCode[league.id]?.name ?? league.name,
    emblemUrl: identityDirectory?.leaguesByCode[league.id]?.emblemUrl ?? null,
    country: identityDirectory?.leaguesByCode[league.id]?.country ?? null,
  }));
}

function backfillFixtureTeamBadges(
  fixture: EnrichedMatchCard,
  identityDirectory: IdentityDirectory,
): EnrichedMatchCard {
  const homeBadge =
    fixture.teams.home.badgeUrl ??
    resolveTeamBadgeForName(identityDirectory, fixture.teams.home.name);
  const awayBadge =
    fixture.teams.away.badgeUrl ??
    resolveTeamBadgeForName(identityDirectory, fixture.teams.away.name);

  const mappedLeague =
    fixture.league &&
    (identityDirectory.leaguesByCode[fixture.league.code]?.emblemUrl ||
      identityDirectory.leaguesByCode[fixture.league.code]?.country)
      ? {
          ...fixture.league,
          emblemUrl:
            identityDirectory.leaguesByCode[fixture.league.code]?.emblemUrl ??
            fixture.league.emblemUrl,
          country:
            identityDirectory.leaguesByCode[fixture.league.code]?.country ??
            fixture.league.country,
        }
      : fixture.league;

  return {
    ...fixture,
    teams: {
      home: {
        ...fixture.teams.home,
        badgeUrl: homeBadge ?? null,
      },
      away: {
        ...fixture.teams.away,
        badgeUrl: awayBadge ?? null,
      },
    },
    league: mappedLeague,
  };
}

function enrichScoreItems(
  items: LeagueScoreItem[],
  fixturesById: Map<string, EnrichedMatchCard>,
): LeagueScoreItem[] {
  return items.map((item) => {
    const linkedFixture = item.sportsrcMatchId
      ? fixturesById.get(item.sportsrcMatchId)
      : null;

    return {
      ...item,
      tournamentImageUrl: resolveTournamentImageUrl(
        item.league.emblemUrl,
        linkedFixture?.posterUrl ?? null,
      ),
    };
  });
}

function findFixtureById(
  fixtures: EnrichedMatchCard[],
  matchId: string | null | undefined,
) {
  if (!matchId) {
    return null;
  }

  return fixtures.find((fixture) => fixture.matchId === matchId) ?? null;
}

function withFixtureIdentity(
  match: ReturnType<typeof normalizeMatchDetail>,
  fixtureContext: EnrichedMatchCard | null,
) {
  if (!fixtureContext) {
    return match;
  }

  return {
    ...match,
    teams: {
      home: {
        ...match.teams.home,
        badgeUrl: match.teams.home.badgeUrl ?? fixtureContext.teams.home.badgeUrl,
      },
      away: {
        ...match.teams.away,
        badgeUrl: match.teams.away.badgeUrl ?? fixtureContext.teams.away.badgeUrl,
      },
    },
    league: match.league ?? fixtureContext.league,
  };
}

async function hydrateStreamAvailability(
  fixture: EnrichedMatchCard | null,
): Promise<EnrichedMatchCard | null> {
  if (!fixture) {
    return null;
  }

  try {
    const detail = await getFootballMatchDetail(fixture.matchId);
    return {
      ...fixture,
      hasStream: detail.sources.length > 0,
      sourceCount: detail.sources.length,
    };
  } catch {
    return fixture;
  }
}

function buildFixtureScoreMap(
  liveMatches: Awaited<ReturnType<typeof aggregateLeagueScores>>["liveMatches"],
  finishedMatches: Awaited<
    ReturnType<typeof aggregateLeagueScores>
  >["finishedMatches"],
) {
  const scoreMap = new Map<
    string,
    {
      score: (typeof liveMatches)[number]["score"];
      status: (typeof liveMatches)[number]["status"];
      league: (typeof liveMatches)[number]["league"];
    }
  >();

  [...liveMatches, ...finishedMatches].forEach((match) => {
    if (!match.sportsrcMatchId) {
      return;
    }

    scoreMap.set(match.sportsrcMatchId, {
      score: match.score,
      status: match.status,
      league: match.league,
    });
  });

  return scoreMap;
}

async function getCoreFootballSnapshot() {
  const [leagues, fixtures] = await Promise.all([
    getFootballLeagues(),
    getFootballMatches(),
  ]);

  const identity = await getIdentityDirectory(leagues);
  const aggregateRaw = await aggregateLeagueScores(leagues, fixtures);

  const normalizedFixtures = fixtures.map((fixture) => normalizeFixture(fixture));
  const normalizedFixtureMap = new Map(
    normalizedFixtures.map((fixture) => [fixture.matchId, fixture]),
  );

  const aggregate = {
    ...aggregateRaw,
    degraded: aggregateRaw.degraded || identity.degraded,
    liveMatches: enrichScoreItems(aggregateRaw.liveMatches, normalizedFixtureMap),
    finishedMatches: enrichScoreItems(
      aggregateRaw.finishedMatches,
      normalizedFixtureMap,
    ),
  };

  const liveMatches =
    aggregate.liveMatches.length > 0
      ? aggregate.liveMatches.map((item) => ({
          ...item,
          homeTeam: {
            ...item.homeTeam,
            badgeUrl:
              item.homeTeam.badgeUrl ??
              resolveTeamBadgeForName(identity.directory, item.homeTeam.name),
          },
          awayTeam: {
            ...item.awayTeam,
            badgeUrl:
              item.awayTeam.badgeUrl ??
              resolveTeamBadgeForName(identity.directory, item.awayTeam.name),
          },
        }))
      : buildFallbackLiveMatches(fixtures, [], Date.now(), {
          resolveTeamBadge: (teamName) =>
            resolveTeamBadgeForName(identity.directory, teamName),
        }).map((item) => ({
          ...item,
          tournamentImageUrl: resolveTournamentImageUrl(
            item.league.emblemUrl,
            item.tournamentImageUrl,
          ),
        }));

  const scoreMap = buildFixtureScoreMap(
    liveMatches,
    aggregate.finishedMatches,
  );

  const enrichedFixtures = fixtures.map((fixture) => {
    const scoreContext = scoreMap.get(fixture.id);

    return normalizeFixture(fixture, {
      league:
        (scoreContext?.league &&
          identity.directory.leaguesByCode[scoreContext.league.code]) ??
        scoreContext?.league ??
        null,
      score: scoreContext?.score ?? null,
      status: scoreContext?.status,
    });
  }).map((fixture) => backfillFixtureTeamBadges(fixture, identity.directory));

  const enrichedFixtureMap = new Map(
    enrichedFixtures.map((fixture) => [fixture.matchId, fixture]),
  );
  const finishedMatches = enrichScoreItems(
    aggregate.finishedMatches.map((item) => ({
      ...item,
      league:
        identity.directory.leaguesByCode[item.league.code] ?? item.league,
      homeTeam: {
        ...item.homeTeam,
        badgeUrl:
          item.homeTeam.badgeUrl ??
          resolveTeamBadgeForName(identity.directory, item.homeTeam.name),
      },
      awayTeam: {
        ...item.awayTeam,
        badgeUrl:
          item.awayTeam.badgeUrl ??
          resolveTeamBadgeForName(identity.directory, item.awayTeam.name),
      },
    })),
    enrichedFixtureMap,
  );

  const finalizedLiveMatches = enrichScoreItems(
    liveMatches.map((item) => ({
      ...item,
      league:
        identity.directory.leaguesByCode[item.league.code] ?? item.league,
    })),
    enrichedFixtureMap,
  );

  return {
    leagues: normalizeLeagueDirectory(leagues, identity.directory),
    fixtures,
    enrichedFixtures,
    aggregate: {
      ...aggregate,
      liveMatches: finalizedLiveMatches,
      finishedMatches,
    },
    liveMatches: finalizedLiveMatches,
  };
}

function withIdentityLeagueSummary(
  league: LeagueSummary,
  identityDirectory: IdentityDirectory,
) {
  return {
    ...league,
    emblemUrl:
      identityDirectory.leaguesByCode[league.code]?.emblemUrl ?? league.emblemUrl,
    country:
      identityDirectory.leaguesByCode[league.code]?.country ?? league.country,
  };
}

export async function getFootballHomePayload(): Promise<ServiceResult<HomePayload>> {
  return withMemoryFallback("home-payload", async () => {
    const snapshot = await getCoreFootballSnapshot();
    const featuredCandidate =
      findFixtureById(snapshot.enrichedFixtures, snapshot.liveMatches[0]?.sportsrcMatchId) ??
      snapshot.enrichedFixtures.find((fixture) => fixture.popular) ??
      snapshot.enrichedFixtures[0] ??
      null;

    const featuredMatch = await hydrateStreamAvailability(featuredCandidate);

    return {
      degraded: snapshot.aggregate.degraded,
      upstreamLastUpdated: snapshot.aggregate.upstreamLastUpdated ?? undefined,
      data: {
        featuredMatch,
        liveMatches: snapshot.liveMatches.slice(0, 14),
        popularMatches: snapshot.enrichedFixtures
          .filter((fixture) => fixture.popular)
          .sort(
            (left, right) =>
              new Date(left.kickoffAt).getTime() -
              new Date(right.kickoffAt).getTime(),
          )
          .slice(0, 8),
        upcomingMatches: snapshot.enrichedFixtures
          .filter((fixture) => fixture.status !== "FINISHED")
          .sort(
            (left, right) =>
              new Date(left.kickoffAt).getTime() -
              new Date(right.kickoffAt).getTime(),
          )
          .slice(0, 16),
        leagues: snapshot.leagues,
        searchFixtures: snapshot.enrichedFixtures.slice(0, 80),
      },
    };
  });
}

export async function getFootballLivePayload(): Promise<ServiceResult<LivePayload>> {
  return withMemoryFallback("live-payload", async () => {
    const snapshot = await getCoreFootballSnapshot();
    const featuredCandidate =
      findFixtureById(snapshot.enrichedFixtures, snapshot.liveMatches[0]?.sportsrcMatchId) ??
      null;

    return {
      degraded: snapshot.aggregate.degraded,
      upstreamLastUpdated: snapshot.aggregate.upstreamLastUpdated ?? undefined,
      data: {
        featuredMatch: await hydrateStreamAvailability(featuredCandidate),
        liveMatches: snapshot.liveMatches,
        leagues: snapshot.leagues,
      },
    };
  });
}

export async function getFootballFixturesPayload(): Promise<
  ServiceResult<EnrichedMatchCard[]>
> {
  return withMemoryFallback("fixtures-payload", async () => {
    const snapshot = await getCoreFootballSnapshot();

    return {
      degraded: snapshot.aggregate.degraded,
      upstreamLastUpdated: snapshot.aggregate.upstreamLastUpdated ?? undefined,
      data: snapshot.enrichedFixtures,
    };
  });
}

export async function getFootballLeaguesPayload(): Promise<
  ServiceResult<LeagueSummary[]>
> {
  return withMemoryFallback("league-directory", async () => {
    const leagueDirectory = await getFootballLeagues();
    const identity = await getIdentityDirectory(leagueDirectory);
    const leagues = normalizeLeagueDirectory(leagueDirectory, identity.directory);

    return {
      degraded: identity.degraded,
      data: leagues,
    };
  });
}

export async function getFootballMatchPayload(
  matchId: string,
): Promise<ServiceResult<MatchPayload>> {
  return withMemoryFallback(`match-payload:${matchId}`, async () => {
    const [detail, snapshot] = await Promise.all([
      getFootballMatchDetail(matchId),
      getCoreFootballSnapshot(),
    ]);

    const scoreContext =
      snapshot.liveMatches.find((match) => match.sportsrcMatchId === matchId) ??
      snapshot.aggregate.finishedMatches.find(
        (match) => match.sportsrcMatchId === matchId,
      ) ??
      null;

    const match = normalizeMatchDetail(detail, {
      league: scoreContext?.league ?? null,
      score: scoreContext?.score ?? null,
      status: scoreContext?.status,
    });
    const fixtureContext = findFixtureById(snapshot.enrichedFixtures, matchId);
    const matchWithIdentity = withFixtureIdentity(match, fixtureContext);

    const relatedMatches = snapshot.enrichedFixtures
      .filter((fixture) => fixture.matchId !== matchId)
      .filter((fixture) => {
        const hoursApart =
          Math.abs(
            new Date(fixture.kickoffAt).getTime() - new Date(match.kickoffAt).getTime(),
          ) /
          (1000 * 60 * 60);

        return hoursApart <= 8 || fixture.popular;
      })
      .slice(0, 6);

    return {
      degraded: snapshot.aggregate.degraded,
      upstreamLastUpdated: snapshot.aggregate.upstreamLastUpdated ?? undefined,
      data: {
        match: matchWithIdentity,
        scoreContext,
        relatedMatches,
      },
    };
  });
}

export async function getFootballMultiviewPayload(
  matchIds: string[],
): Promise<ServiceResult<MultiviewPayload>> {
  const sanitizedMatchIds = sanitizeMultiviewMatchIds(matchIds);

  return withMemoryFallback(
    `multiview-payload:${sanitizedMatchIds.join(",")}`,
    async () => {
      const snapshot = await getCoreFootballSnapshot();

      if (sanitizedMatchIds.length === 0) {
        return {
          degraded: snapshot.aggregate.degraded,
          upstreamLastUpdated: snapshot.aggregate.upstreamLastUpdated ?? undefined,
          data: {
            items: [],
            unavailable: [],
          },
        };
      }

      const detailLimit = pLimit(4);
      type DetailFetchResult =
        | {
            matchId: string;
            detail: Awaited<ReturnType<typeof getFootballMatchDetail>>;
            error: null;
          }
        | {
            matchId: string;
            detail: null;
            error: AppError;
          };

      const settled: DetailFetchResult[] = await Promise.all(
        sanitizedMatchIds.map((matchId) =>
          detailLimit(async () => {
            try {
              const detail = await getFootballMatchDetail(matchId);

              return {
                matchId,
                detail,
                error: null,
              };
            } catch (error) {
              return {
                matchId,
                detail: null,
                error: toAppError(error),
              };
            }
          }),
        ),
      );

      const items = settled
        .filter(
          (
            item,
          ): item is Extract<DetailFetchResult, { error: null }> =>
            item.error === null,
        )
        .map((item) => {
          const scoreContext =
            snapshot.liveMatches.find(
              (liveMatch) => liveMatch.sportsrcMatchId === item.matchId,
            ) ??
            snapshot.aggregate.finishedMatches.find(
              (finishedMatch) => finishedMatch.sportsrcMatchId === item.matchId,
            ) ??
            null;

          const normalized = normalizeMatchDetail(item.detail, {
            league: scoreContext?.league ?? null,
            score: scoreContext?.score ?? null,
            status: scoreContext?.status,
          });

          return {
            match: withFixtureIdentity(
              normalized,
              findFixtureById(snapshot.enrichedFixtures, item.matchId),
            ),
            scoreContext,
          };
        });

      const unavailable = settled
        .filter(
          (
            item,
          ): item is Extract<DetailFetchResult, { detail: null }> =>
            item.detail === null,
        )
        .map((item) => ({
          matchId: item.matchId,
          reason: item.error.code,
          message: item.error.message,
        }));

      return {
        degraded: snapshot.aggregate.degraded || unavailable.length > 0,
        upstreamLastUpdated: snapshot.aggregate.upstreamLastUpdated ?? undefined,
        data: {
          items,
          unavailable,
        },
      };
    },
  );
}

export async function getFootballLeagueTablePayload(
  code: string,
): Promise<ServiceResult<LeagueTablePayload>> {
  return withMemoryFallback(`league-table:${code}`, async () => {
    const table = await getFootballLeagueTable(code);
    const normalized = normalizeLeagueTable(table);

    return {
      upstreamLastUpdated: normalized.lastUpdated ?? undefined,
      data: normalized,
    };
  });
}

export async function getFootballLeagueScoresPayload(
  code: string,
): Promise<ServiceResult<LeagueScoresPayload>> {
  return withMemoryFallback(`league-scores:${code}`, async () => {
    const [table, fixtures, leagueDirectory] = await Promise.all([
      getFootballLeagueTable(code).catch((error) => {
        const appError = toAppError(error);
        if (appError.code === "NOT_FOUND") {
          return null;
        }

        throw error;
      }),
      getFootballMatches(),
      getFootballLeagues(),
    ]);
    const identity = await getIdentityDirectory(leagueDirectory);

    if (!table && !leagueDirectory.some((league) => league.id === code)) {
      throw new AppError("NOT_FOUND", `League ${code} was not found.`, 404);
    }

    const rawAggregate = await aggregateLeagueScores(
      leagueDirectory.filter((league) => league.id === code),
      fixtures,
    );
    const fixtureMap = new Map(
      fixtures.map((fixture) => [
        fixture.id,
        normalizeFixture(fixture),
      ]),
    );
    const aggregate = {
      ...rawAggregate,
      degraded: rawAggregate.degraded || identity.degraded,
      liveMatches: enrichScoreItems(rawAggregate.liveMatches, fixtureMap).map(
        (item) => ({
          ...item,
          league: withIdentityLeagueSummary(item.league, identity.directory),
          homeTeam: {
            ...item.homeTeam,
            badgeUrl:
              item.homeTeam.badgeUrl ??
              resolveTeamBadgeForName(identity.directory, item.homeTeam.name),
          },
          awayTeam: {
            ...item.awayTeam,
            badgeUrl:
              item.awayTeam.badgeUrl ??
              resolveTeamBadgeForName(identity.directory, item.awayTeam.name),
          },
        }),
      ),
      finishedMatches: enrichScoreItems(
        rawAggregate.finishedMatches,
        fixtureMap,
      ).map((item) => ({
        ...item,
        league: withIdentityLeagueSummary(item.league, identity.directory),
        homeTeam: {
          ...item.homeTeam,
          badgeUrl:
            item.homeTeam.badgeUrl ??
            resolveTeamBadgeForName(identity.directory, item.homeTeam.name),
        },
        awayTeam: {
          ...item.awayTeam,
          badgeUrl:
            item.awayTeam.badgeUrl ??
            resolveTeamBadgeForName(identity.directory, item.awayTeam.name),
        },
      })),
    };

    const league =
      table
        ? withIdentityLeagueSummary(
            normalizeLeagueSummaryFromTable(table),
            identity.directory,
          )
        : aggregate.liveMatches[0]?.league ??
      aggregate.finishedMatches[0]?.league ??
      {
        code,
        name:
          leagueDirectory.find((league) => league.id === code)?.name ?? code,
        emblemUrl: identity.directory.leaguesByCode[code]?.emblemUrl ?? null,
        country: identity.directory.leaguesByCode[code]?.country ?? null,
      };

    return {
      degraded: aggregate.degraded,
      upstreamLastUpdated:
        aggregate.upstreamLastUpdated ?? table?.last_updated ?? undefined,
      data: {
        league,
        liveMatches: aggregate.liveMatches,
        finishedMatches: aggregate.finishedMatches,
        lastUpdated: aggregate.upstreamLastUpdated ?? table?.last_updated ?? null,
      },
    };
  });
}

export async function getUpstreamHealthPayload() {
  try {
    const [home, leagues] = await Promise.all([
      getFootballMatches(),
      getFootballLeagues(),
    ]);

    return {
      healthy: true,
      checks: {
        matches: home.length,
        leagues: leagues.length,
      },
    };
  } catch (error) {
    const appError = toAppError(error);

    return {
      healthy: false,
      checks: {
        matches: 0,
        leagues: 0,
      },
      error: {
        code: appError.code,
        message: appError.message,
      },
    };
  }
}

export function assertFound<T>(value: T | null | undefined, message: string): T {
  if (!value) {
    throw new AppError("NOT_FOUND", message, 404);
  }

  return value;
}
