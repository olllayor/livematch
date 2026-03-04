import type { LeagueScoreItem } from "@/lib/football/types";
import { normalizeTeam } from "@/lib/sportsrc/normalizers";
import type { RawFootballMatch } from "@/lib/sportsrc/raw-types";

const LIVE_LOOKBACK_MS = 3 * 60 * 60 * 1000;
const LIVE_LOOKAHEAD_MS = 10 * 60 * 1000;

function inferTeamName(title: string, side: "home" | "away") {
  const [home, away] = title.split(" vs ");
  const fallback = side === "home" ? home : away;
  return fallback?.trim() || (side === "home" ? "Home side" : "Away side");
}

function isFixtureLikelyLive(fixture: RawFootballMatch, now = Date.now()) {
  if (fixture.id.startsWith("live_")) {
    return true;
  }

  return (
    fixture.date >= now - LIVE_LOOKBACK_MS &&
    fixture.date <= now + LIVE_LOOKAHEAD_MS
  );
}

export function buildFallbackLiveMatches(
  fixtures: RawFootballMatch[],
  existingMatchIds: string[] = [],
  now = Date.now(),
  options?: {
    resolveTeamBadge?: (teamName: string) => string | null;
  },
): LeagueScoreItem[] {
  const takenMatchIds = new Set(existingMatchIds.filter(Boolean));

  return fixtures
    .filter((fixture) => !takenMatchIds.has(fixture.id))
    .filter((fixture) => isFixtureLikelyLive(fixture, now))
    .sort((left, right) => {
      const leftPriority = Number(left.id.startsWith("live_"));
      const rightPriority = Number(right.id.startsWith("live_"));

      if (leftPriority !== rightPriority) {
        return rightPriority - leftPriority;
      }

      if (left.popular !== right.popular) {
        return Number(right.popular) - Number(left.popular);
      }

      return left.date - right.date;
    })
    .map((fixture) => {
      const normalizedHome = normalizeTeam(
        fixture.teams.home,
        inferTeamName(fixture.title, "home"),
      );
      const normalizedAway = normalizeTeam(
        fixture.teams.away,
        inferTeamName(fixture.title, "away"),
      );

      return {
        scoreMatchId: fixture.id,
        sportsrcMatchId: fixture.id,
        kickoffAt: new Date(fixture.date).toISOString(),
        status: "LIVE" as const,
        tournamentImageUrl: fixture.poster || null,
        homeTeam: {
          ...normalizedHome,
          badgeUrl:
            normalizedHome.badgeUrl ??
            options?.resolveTeamBadge?.(normalizedHome.name) ??
            null,
        },
        awayTeam: {
          ...normalizedAway,
          badgeUrl:
            normalizedAway.badgeUrl ??
            options?.resolveTeamBadge?.(normalizedAway.name) ??
            null,
        },
        score: {
          home: null,
          away: null,
          winner: null,
        },
        referee: null,
        league: {
          code: "LIVE",
          name: "SportSRC Live Feed",
          emblemUrl: null,
          country: null,
        },
      };
    });
}
