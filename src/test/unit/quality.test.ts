import { assessFixtureQuality } from "@/lib/football/quality";

describe("assessFixtureQuality", () => {
  it("flags placeholder broadcaster fixtures as low confidence", () => {
    const result = assessFixtureQuality({
      id: "sky-sports-news-ssn-breaking-sports-news",
      title: "Sky Sports News | SSN Breaking Sports News",
      category: "football",
      date: 0,
      popular: true,
      poster: "",
      teams: {
        home: {
          name: null,
          badge: "",
        },
        away: {
          name: null,
          badge: "",
        },
      },
    });

    expect(result.isLowConfidence).toBe(true);
    expect(result.reasons).toContain("invalid-kickoff");
    expect(result.reasons).toContain("broadcast-title");
    expect(result.warning).toMatch(/incomplete upstream fixture/i);
  });

  it("keeps normal fixtures visible", () => {
    const result = assessFixtureQuality({
      id: "arsenal-vs-chelsea",
      title: "Arsenal vs Chelsea",
      category: "football",
      date: Date.parse("2026-03-05T18:00:00Z"),
      popular: false,
      poster: "",
      teams: {
        home: {
          name: "Arsenal",
          badge: "",
        },
        away: {
          name: "Chelsea",
          badge: "",
        },
      },
    });

    expect(result.isLowConfidence).toBe(false);
    expect(result.warning).toBeNull();
  });
});
