import matchesFixture from "@/test/fixtures/sportsrc/matches-football.json";
import scoresFixture from "@/test/fixtures/sportsrc/scores-pl.json";
import {
  buildFixtureCandidates,
  normalizeComparableName,
  reconcileScoreMatchToFixture,
  tokenDiceSimilarity,
} from "@/lib/football/reconcile";

describe("reconciliation", () => {
  const fixture = matchesFixture.data.find(
    (item) => item.teams.home.name && item.teams.away.name,
  )!;

  it("normalizes comparable names by stripping noise", () => {
    expect(normalizeComparableName("Atlético Madrid FC")).toBe(
      "atletico madrid",
    );
  });

  it("keeps high similarity for close football names", () => {
    expect(tokenDiceSimilarity("Brighton & Hove Albion FC", "Brighton Hove")).toBe(
      0.8,
    );
  });

  it("matches an exact fixture candidate when teams and kickoff align", () => {
    const candidates = buildFixtureCandidates([fixture]);
    const syntheticScore = {
      ...scoresFixture.data.finished[0],
      utcDate: new Date(fixture.date).toISOString(),
      homeTeam: {
        ...scoresFixture.data.finished[0].homeTeam,
        name: fixture.teams.home.name,
      },
      awayTeam: {
        ...scoresFixture.data.finished[0].awayTeam,
        name: fixture.teams.away.name,
      },
    };

    expect(reconcileScoreMatchToFixture(syntheticScore, candidates)).toBe(
      fixture.id,
    );
  });

  it("rejects ambiguous candidates", () => {
    const candidates = buildFixtureCandidates([
      fixture,
      {
        ...fixture,
        id: `${fixture.id}-clone`,
      },
    ]);
    const syntheticScore = {
      ...scoresFixture.data.finished[0],
      utcDate: new Date(fixture.date).toISOString(),
      homeTeam: {
        ...scoresFixture.data.finished[0].homeTeam,
        name: fixture.teams.home.name,
      },
      awayTeam: {
        ...scoresFixture.data.finished[0].awayTeam,
        name: fixture.teams.away.name,
      },
    };

    expect(reconcileScoreMatchToFixture(syntheticScore, candidates)).toBeNull();
  });
});
