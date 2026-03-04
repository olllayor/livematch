import pLimit from "p-limit";

import { AppError } from "@/lib/http/errors";
import type { LeagueScoreItem } from "@/lib/football/types";
import { buildFixtureCandidates, reconcileScoreMatchToFixture } from "@/lib/football/reconcile";
import { normalizeLeagueScoreItem } from "@/lib/sportsrc/normalizers";
import { getFootballLeagueScores } from "@/lib/sportsrc/client";
import type { RawFootballMatch, RawLeague } from "@/lib/sportsrc/raw-types";

const MAX_CONCURRENCY = 4;

function maxIsoDate(values: Array<string | null | undefined>) {
  return values
    .filter((value): value is string => Boolean(value))
    .sort((left, right) => new Date(right).getTime() - new Date(left).getTime())[0];
}

export async function aggregateLeagueScores(
  leagues: RawLeague[],
  fixtures: RawFootballMatch[],
) {
  const limit = pLimit(MAX_CONCURRENCY);
  const fixtureCandidates = buildFixtureCandidates(fixtures);

  const settled = await Promise.allSettled(
    leagues.map((league) =>
      limit(async () => {
        const scores = await getFootballLeagueScores(league.id);

        return {
          leagueCode: league.id,
          lastUpdated: scores.last_updated ?? null,
          liveMatches: scores.live.map((match) =>
            normalizeLeagueScoreItem(
              match,
              reconcileScoreMatchToFixture(match, fixtureCandidates),
            ),
          ),
          finishedMatches: scores.finished.map((match) =>
            normalizeLeagueScoreItem(
              match,
              reconcileScoreMatchToFixture(match, fixtureCandidates),
            ),
          ),
        };
      }),
    ),
  );

  const successes = settled
    .filter(
      (
        result,
      ): result is PromiseFulfilledResult<{
        leagueCode: string;
        lastUpdated: string | null;
        liveMatches: LeagueScoreItem[];
        finishedMatches: LeagueScoreItem[];
      }> => result.status === "fulfilled",
    )
    .map((result) => result.value);

  const failedCount = settled.length - successes.length;
  const failureRatio = settled.length === 0 ? 1 : failedCount / settled.length;

  if (successes.length === 0 || failureRatio > 0.4) {
    throw new AppError(
      "UPSTREAM_UNAVAILABLE",
      "Too many SportSRC league score feeds failed during aggregation.",
      503,
      { failedCount, total: settled.length },
    );
  }

  return {
    degraded: failedCount > 0,
    upstreamLastUpdated: maxIsoDate(successes.map((result) => result.lastUpdated)),
    liveMatches: successes
      .flatMap((result) => result.liveMatches)
      .sort(
        (left, right) =>
          new Date(left.kickoffAt).getTime() - new Date(right.kickoffAt).getTime(),
      ),
    finishedMatches: successes
      .flatMap((result) => result.finishedMatches)
      .sort(
        (left, right) =>
          new Date(right.kickoffAt).getTime() - new Date(left.kickoffAt).getTime(),
      ),
  };
}
