import type { LeagueSummary, TeamSummary } from "@/lib/football/types";
import { normalizeComparableName } from "@/lib/football/reconcile";
import type { FavoriteClub, FavoriteCompetition } from "@/lib/favorites/types";

function normalizeFallbackToken(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildCanonicalClubKey(name: string) {
  return normalizeComparableName(name) || normalizeFallbackToken(name) || "unknown-club";
}

export function buildCompetitionFavoriteKey(code: string): FavoriteCompetition["key"] {
  return `competition:${code}`;
}

export function buildClubFavoriteKey(canonicalClubKey: string): FavoriteClub["key"] {
  return `club:${canonicalClubKey}`;
}

export function buildFavoriteCompetition(
  league: LeagueSummary,
): FavoriteCompetition {
  return {
    kind: "competition",
    key: buildCompetitionFavoriteKey(league.code),
    code: league.code,
    name: league.name,
    emblemUrl: league.emblemUrl,
    country: league.country,
  };
}

export function buildFavoriteClub(
  team: TeamSummary,
  context?: {
    competitionCode?: string | null;
  },
): FavoriteClub {
  const canonicalClubKey =
    team.canonicalClubKey || buildCanonicalClubKey(team.name);

  return {
    kind: "club",
    key: buildClubFavoriteKey(canonicalClubKey),
    canonicalClubKey,
    name: team.name,
    shortName: team.shortName,
    teamCode: team.teamCode,
    badgeUrl: team.badgeUrl,
    sportsrcTeamId: team.sportsrcTeamId,
    lastSeenCompetitionCode: context?.competitionCode ?? null,
  };
}

