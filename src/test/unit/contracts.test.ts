import detailFixture from "@/test/fixtures/sportsrc/detail-football.json";
import leaguesFixture from "@/test/fixtures/sportsrc/leagues.json";
import matchesFixture from "@/test/fixtures/sportsrc/matches-football.json";
import scoresFixture from "@/test/fixtures/sportsrc/scores-pl.json";
import sportsFixture from "@/test/fixtures/sportsrc/sports.json";
import tableFixture from "@/test/fixtures/sportsrc/table-pl.json";
import {
  detailResponseSchema,
  leaguesResponseSchema,
  matchesResponseSchema,
  scoresResponseSchema,
  sportsResponseSchema,
  tableResponseSchema,
} from "@/lib/sportsrc/schemas";

describe("SportSRC contract fixtures", () => {
  it("validates the checked-in SportsRC payloads", () => {
    expect(sportsResponseSchema.safeParse(sportsFixture).success).toBe(true);
    expect(matchesResponseSchema.safeParse(matchesFixture).success).toBe(true);
    expect(detailResponseSchema.safeParse(detailFixture).success).toBe(true);
    expect(leaguesResponseSchema.safeParse(leaguesFixture).success).toBe(true);
    expect(tableResponseSchema.safeParse(tableFixture).success).toBe(true);
    expect(scoresResponseSchema.safeParse(scoresFixture).success).toBe(true);
  });

  it("tolerates missing optional image fields", () => {
    const altered = structuredClone(matchesFixture);
    altered.data[0].teams.home.badge = "";
    altered.data[0].poster = "";

    expect(matchesResponseSchema.safeParse(altered).success).toBe(true);
  });
});
