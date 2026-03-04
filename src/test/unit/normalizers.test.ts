import detailFixture from "@/test/fixtures/sportsrc/detail-football.json";
import scoresFixture from "@/test/fixtures/sportsrc/scores-pl.json";
import tableFixture from "@/test/fixtures/sportsrc/table-pl.json";
import {
  normalizeLeagueScoreItem,
  normalizeLeagueTable,
  normalizeMatchDetail,
} from "@/lib/sportsrc/normalizers";

describe("normalizers", () => {
  it("sorts stream sources by hd, viewers, then stream number", () => {
    const detail = normalizeMatchDetail(detailFixture.data);

    expect(detail.sources[0].hd).toBe(true);
    expect(detail.selectedSource?.streamNo).toBe(1);
    expect(detail.hasStream).toBe(true);
    expect(detail.sourceCount).toBe(detailFixture.data.sources.length);
  });

  it("normalizes league table rows", () => {
    const table = normalizeLeagueTable(tableFixture.data);

    expect(table.league.code).toBe("PL");
    expect(table.rows[0].position).toBe(1);
    expect(table.rows[0].teamName.length).toBeGreaterThan(0);
  });

  it("normalizes score items into the public shape", () => {
    const liveOrFinished =
      scoresFixture.data.live[0] ?? scoresFixture.data.finished[0];
    const item = normalizeLeagueScoreItem(liveOrFinished, null);

    expect(item.league.code).toBe("PL");
    expect(item.homeTeam.name.length).toBeGreaterThan(0);
    expect(item.score.home).not.toBeUndefined();
    expect(item.tournamentImageUrl).toBe(item.league.emblemUrl);
  });
});
