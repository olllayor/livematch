import matchesFixture from "@/test/fixtures/sportsrc/matches-football.json";
import { buildFallbackLiveMatches } from "@/lib/football/live-fallback";

describe("aggregate live fallback", () => {
  const seedFixture = matchesFixture.data[0]!;

  it("derives live cards from current fixtures when score feeds are empty", () => {
    const now = Date.now();
    const fixtures = [
      {
        ...seedFixture,
        id: "live-demo-home-vs-away",
        title: "Demo Home vs Demo Away",
        date: now - 5 * 60 * 1000,
        teams: {
          home: {
            ...seedFixture.teams.home,
            name: "Demo Home",
          },
          away: {
            ...seedFixture.teams.away,
            name: "Demo Away",
          },
        },
      },
    ];

    const liveMatches = buildFallbackLiveMatches(fixtures, [], now);

    expect(liveMatches).toHaveLength(1);
    expect(liveMatches[0]).toMatchObject({
      sportsrcMatchId: "live-demo-home-vs-away",
      status: "LIVE",
      homeTeam: {
        name: "Demo Home",
      },
      awayTeam: {
        name: "Demo Away",
      },
      league: {
        code: "LIVE",
        name: "SportSRC Live Feed",
      },
    });
  });

  it("does not duplicate fixtures already covered by a score-linked live match", () => {
    const now = Date.now();
    const fixtures = [
      {
        ...seedFixture,
        id: "live-demo-home-vs-away",
        date: now - 5 * 60 * 1000,
      },
    ];

    const liveMatches = buildFallbackLiveMatches(
      fixtures,
      ["live-demo-home-vs-away"],
      now,
    );

    expect(liveMatches).toHaveLength(0);
  });
});
