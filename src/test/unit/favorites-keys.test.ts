import { buildCanonicalClubKey, buildFavoriteClub } from "@/lib/favorites/keys";

describe("favorites keys", () => {
  it("stabilizes canonical club keys across common football suffixes", () => {
    expect(buildCanonicalClubKey("Arsenal FC")).toBe(buildCanonicalClubKey("Arsenal"));
    expect(buildCanonicalClubKey("Real Madrid CF")).toBe(
      buildCanonicalClubKey("Real Madrid"),
    );
  });

  it("builds favorite club payloads with persisted context", () => {
    const favorite = buildFavoriteClub(
      {
        name: "Arsenal",
        shortName: "Arsenal",
        teamCode: "ARS",
        badgeUrl: "https://sportsrc.org/img/score/57.png",
        sportsrcTeamId: 57,
        canonicalClubKey: "arsenal",
      },
      { competitionCode: "PL" },
    );

    expect(favorite.key).toBe("club:arsenal");
    expect(favorite.lastSeenCompetitionCode).toBe("PL");
    expect(favorite.sportsrcTeamId).toBe(57);
  });
});

