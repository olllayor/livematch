import leaguesFixture from "@/test/fixtures/sportsrc/leagues.json";
import scoresFixture from "@/test/fixtures/sportsrc/scores-pl.json";
import tableFixture from "@/test/fixtures/sportsrc/table-pl.json";
import {
  buildIdentityDirectoryFromSnapshots,
  createIdentityDirectoryBase,
  registerTeamBadgeCandidate,
  resolveTeamBadgeForName,
  resolveTournamentImageUrl,
} from "@/lib/football/identity-directory";

describe("identity directory", () => {
  it("builds league and team identity data from table payloads", () => {
    const leagues = leaguesFixture.data.filter((league) => league.id === "PL");
    const directory = buildIdentityDirectoryFromSnapshots(leagues, [
      {
        leagueCode: "PL",
        table: tableFixture.data,
        scores: null,
        lastUpdated: tableFixture.data.last_updated ?? null,
      },
    ]);

    expect(directory.leaguesByCode.PL?.emblemUrl).toBe(
      tableFixture.data.competition.emblem,
    );
    expect(resolveTeamBadgeForName(directory, "Arsenal")).toContain(
      "sportsrc.org",
    );
  });

  it("falls back to score payloads when table data is unavailable", () => {
    const leagues = leaguesFixture.data.filter((league) => league.id === "PL");
    const directory = buildIdentityDirectoryFromSnapshots(leagues, [
      {
        leagueCode: "PL",
        table: null,
        scores: scoresFixture.data,
        lastUpdated: scoresFixture.data.last_updated ?? null,
      },
    ]);

    const firstMatch =
      scoresFixture.data.live[0] ?? scoresFixture.data.finished[0];
    expect(directory.leaguesByCode.PL?.emblemUrl).toBe(
      firstMatch.competition.emblem,
    );
    expect(resolveTeamBadgeForName(directory, firstMatch.homeTeam.name)).toBe(
      firstMatch.homeTeam.crest,
    );
  });

  it("keeps badge backfill unresolved when name collisions are ambiguous", () => {
    const directory = createIdentityDirectoryBase([{ id: "PL", name: "PL" }]);

    registerTeamBadgeCandidate(
      directory,
      "Arsenal FC",
      "https://example.com/a.png",
    );
    registerTeamBadgeCandidate(
      directory,
      "Arsenal",
      "https://example.com/b.png",
    );

    expect(resolveTeamBadgeForName(directory, "Arsenal")).toBeNull();
  });

  it("resolves tournament image URL by league emblem first, then fixture poster", () => {
    expect(
      resolveTournamentImageUrl("https://example.com/emblem.png", "https://example.com/poster.png"),
    ).toBe("https://example.com/emblem.png");
    expect(
      resolveTournamentImageUrl(null, "https://example.com/poster.png"),
    ).toBe("https://example.com/poster.png");
    expect(resolveTournamentImageUrl(null, null)).toBeNull();
  });
});
