import type { RawFootballDetail, RawFootballMatch } from "@/lib/sportsrc/raw-types";

const LOW_CONFIDENCE_TITLE_PATTERNS = [
  /\bsky sports\b/i,
  /\bssn\b/i,
  /\bbreaking sports news\b/i,
  /\bsports news\b/i,
  /\blive stream\b/i,
  /\bchannel\b/i,
  /\bradio\b/i,
];

const PLACEHOLDER_TEAM_NAMES = new Set(["home side", "away side"]);

type FixtureLike = RawFootballMatch | RawFootballDetail;

export type FixtureQualityAssessment = {
  isLowConfidence: boolean;
  reasons: string[];
  warning: string | null;
};

function splitFixtureTitle(title: string) {
  const [home, away] = title.split(" vs ");

  return {
    home: home?.trim() ?? "",
    away: away?.trim() ?? "",
    hasValidSplit: Boolean(home?.trim() && away?.trim()),
  };
}

function toDerivedTeamName(
  fixture: FixtureLike,
  side: "home" | "away",
) {
  const existing = fixture.teams[side].name?.trim();

  if (existing) {
    return existing;
  }

  const split = splitFixtureTitle(fixture.title);
  const fallback = side === "home" ? split.home : split.away;

  return fallback || (side === "home" ? "Home side" : "Away side");
}

function usesFallbackTeamNames(fixture: FixtureLike) {
  return !fixture.teams.home.name?.trim() && !fixture.teams.away.name?.trim();
}

export function assessFixtureQuality(
  fixture: FixtureLike,
): FixtureQualityAssessment {
  const reasons: string[] = [];
  const kickoffAtMs = Number(fixture.date);
  const split = splitFixtureTitle(fixture.title);
  const derivedHomeName = toDerivedTeamName(fixture, "home").toLowerCase();
  const derivedAwayName = toDerivedTeamName(fixture, "away").toLowerCase();

  if (!Number.isFinite(kickoffAtMs) || kickoffAtMs <= 0) {
    reasons.push("invalid-kickoff");
  }

  if (!split.hasValidSplit) {
    reasons.push("invalid-title");
  }

  if (usesFallbackTeamNames(fixture)) {
    reasons.push("fallback-teams");
  }

  if (
    PLACEHOLDER_TEAM_NAMES.has(derivedHomeName) ||
    PLACEHOLDER_TEAM_NAMES.has(derivedAwayName)
  ) {
    reasons.push("placeholder-teams");
  }

  if (LOW_CONFIDENCE_TITLE_PATTERNS.some((pattern) => pattern.test(fixture.title))) {
    reasons.push("broadcast-title");
  }

  const uniqueReasons = [...new Set(reasons)];

  return {
    isLowConfidence: uniqueReasons.length > 0,
    reasons: uniqueReasons,
    warning:
      uniqueReasons.length > 0
        ? "This match came from an incomplete upstream fixture and may be missing reliable team or kickoff data."
        : null,
  };
}
