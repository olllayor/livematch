import type { RawFootballMatch, RawFootballScoreMatch } from "@/lib/sportsrc/raw-types";

const STOP_WORDS = new Set([
  "fc",
  "cf",
  "sc",
  "afc",
  "club",
  "the",
  "ac",
  "fk",
  "sk",
]);

export type FixtureCandidate = {
  matchId: string;
  kickoffAtMs: number;
  homeName: string;
  awayName: string;
};

export function normalizeComparableName(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token))
    .join(" ");
}

function toTokenSet(value: string | null | undefined) {
  return new Set(normalizeComparableName(value).split(" ").filter(Boolean));
}

export function tokenDiceSimilarity(
  left: string | null | undefined,
  right: string | null | undefined,
) {
  const leftTokens = toTokenSet(left);
  const rightTokens = toTokenSet(right);

  if (leftTokens.size === 0 || rightTokens.size === 0) {
    return 0;
  }

  let overlap = 0;

  leftTokens.forEach((token) => {
    if (rightTokens.has(token)) {
      overlap += 1;
    }
  });

  return (2 * overlap) / (leftTokens.size + rightTokens.size);
}

export function buildFixtureCandidates(fixtures: RawFootballMatch[]): FixtureCandidate[] {
  return fixtures.map((fixture) => ({
    matchId: fixture.id,
    kickoffAtMs: fixture.date,
    homeName:
      fixture.teams.home.name ??
      fixture.title.split(" vs ")[0]?.trim() ??
      "Home side",
    awayName:
      fixture.teams.away.name ??
      fixture.title.split(" vs ")[1]?.trim() ??
      "Away side",
  }));
}

export function reconcileScoreMatchToFixture(
  scoreMatch: RawFootballScoreMatch,
  candidates: FixtureCandidate[],
): string | null {
  const scoreKickoffMs = new Date(scoreMatch.utcDate).getTime();
  const viable = candidates
    .map((candidate) => {
      const homeScore = tokenDiceSimilarity(
        scoreMatch.homeTeam.name,
        candidate.homeName,
      );
      const awayScore = tokenDiceSimilarity(
        scoreMatch.awayTeam.name,
        candidate.awayName,
      );
      const kickoffDiffHours =
        Math.abs(scoreKickoffMs - candidate.kickoffAtMs) / (1000 * 60 * 60);

      return {
        matchId: candidate.matchId,
        homeScore,
        awayScore,
        kickoffDiffHours,
        combinedScore: homeScore + awayScore,
      };
    })
    .filter(
      (candidate) =>
        candidate.homeScore >= 0.8 &&
        candidate.awayScore >= 0.8 &&
        candidate.kickoffDiffHours <= 6,
    )
    .sort((left, right) => right.combinedScore - left.combinedScore);

  if (viable.length === 0) {
    return null;
  }

  if (
    viable.length > 1 &&
    Math.abs(viable[0].combinedScore - viable[1].combinedScore) < 0.05
  ) {
    return null;
  }

  return viable[0].matchId;
}
