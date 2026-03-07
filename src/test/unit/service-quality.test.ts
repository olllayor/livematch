import { aggregateLeagueScores } from "@/lib/football/aggregate-live";
import { getIdentityDirectory } from "@/lib/football/identity-directory";
import {
  getFootballLeagues,
  getFootballMatchDetail,
  getFootballMatches,
} from "@/lib/sportsrc/client";
import {
  getFootballHomePayload,
  getFootballMatchPayload,
} from "@/lib/football/service";

vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({
  addBreadcrumb: vi.fn(),
  setTag: vi.fn(),
}));

vi.mock("@/lib/sportsrc/client", () => ({
  getFootballLeagues: vi.fn(),
  getFootballMatches: vi.fn(),
  getFootballMatchDetail: vi.fn(),
  getFootballLeagueTable: vi.fn(),
}));

vi.mock("@/lib/football/aggregate-live", () => ({
  aggregateLeagueScores: vi.fn(),
}));

vi.mock("@/lib/football/identity-directory", () => ({
  getIdentityDirectory: vi.fn(),
  resolveTeamBadgeForName: vi.fn(() => null),
  resolveTournamentImageUrl: vi.fn(
    (leagueEmblemUrl: string | null, fixturePosterUrl: string | null) =>
      leagueEmblemUrl ?? fixturePosterUrl ?? null,
  ),
}));

const mockedGetFootballLeagues = vi.mocked(getFootballLeagues);
const mockedGetFootballMatches = vi.mocked(getFootballMatches);
const mockedGetFootballMatchDetail = vi.mocked(getFootballMatchDetail);
const mockedAggregateLeagueScores = vi.mocked(aggregateLeagueScores);
const mockedGetIdentityDirectory = vi.mocked(getIdentityDirectory);

const fixtures = [
  {
    id: "good-match",
    title: "Alpha vs Beta",
    category: "football",
    date: Date.parse("2026-03-05T18:00:00Z"),
    popular: true,
    poster: "https://example.com/poster-1.png",
    teams: {
      home: { name: "Alpha", badge: null },
      away: { name: "Beta", badge: null },
    },
  },
  {
    id: "sky-sports-news-ssn-breaking-sports-news",
    title: "Sky Sports News | SSN Breaking Sports News",
    category: "football",
    date: 0,
    popular: true,
    poster: "",
    teams: {
      home: { name: null, badge: "" },
      away: { name: null, badge: "" },
    },
  },
];

function buildDetail(matchId: string, title: string) {
  const [home, away] = title.split(" vs ");

  return {
    id: matchId,
    title,
    category: "football",
    date: Date.parse("2026-03-05T18:00:00Z"),
    popular: false,
    poster: null,
    teams: {
      home: { name: home ?? null, badge: null },
      away: { name: away ?? null, badge: null },
    },
    sources: [
      {
        id: `${matchId}-source`,
        streamNo: 1,
        language: "en",
        hd: true,
        embedUrl: `https://example.com/embed/${matchId}`,
        source: "echo",
        viewers: 12,
      },
    ],
  };
}

describe("football service quality gates", () => {
  beforeEach(() => {
    mockedGetFootballLeagues.mockReset();
    mockedGetFootballMatches.mockReset();
    mockedGetFootballMatchDetail.mockReset();
    mockedAggregateLeagueScores.mockReset();
    mockedGetIdentityDirectory.mockReset();

    mockedGetFootballLeagues.mockResolvedValue([
      {
        id: "PL",
        name: "Premier League",
      },
    ] as never);

    mockedGetFootballMatches.mockResolvedValue(fixtures as never);
    mockedAggregateLeagueScores.mockResolvedValue({
      degraded: false,
      upstreamLastUpdated: "2026-03-05T18:00:00.000Z",
      liveMatches: [],
      finishedMatches: [],
    } as never);
    mockedGetIdentityDirectory.mockResolvedValue({
      degraded: false,
      directory: {
        leaguesByCode: {},
        teamBadgeByName: {},
      },
      stale: false,
      upstreamLastUpdated: "2026-03-05T18:00:00.000Z",
    } as never);
    mockedGetFootballMatchDetail.mockImplementation(async (matchId) => {
      if (matchId === "good-match") {
        return buildDetail("good-match", "Alpha vs Beta") as never;
      }

      return {
        ...buildDetail(
          "sky-sports-news-ssn-breaking-sports-news",
          "Sky Sports News | SSN Breaking Sports News",
        ),
        date: 0,
        teams: {
          home: { name: null, badge: "" },
          away: { name: null, badge: "" },
        },
      } as never;
    });
  });

  it("filters low-confidence fixtures from discovery payloads", async () => {
    const payload = await getFootballHomePayload();

    expect(payload.data.popularMatches.map((match) => match.matchId)).toEqual([
      "good-match",
    ]);
    expect(payload.data.searchFixtures.map((match) => match.matchId)).toEqual([
      "good-match",
    ]);
    expect(payload.meta.filteredFixtures).toBe(1);
    expect(payload.meta.warnings?.[0]).toMatch(/filtered 1 low-confidence fixture/i);
  });

  it("keeps direct match routes reachable with a warning", async () => {
    const payload = await getFootballMatchPayload(
      "sky-sports-news-ssn-breaking-sports-news",
    );

    expect(payload.data.match.matchId).toBe(
      "sky-sports-news-ssn-breaking-sports-news",
    );
    expect(payload.data.match.dataQualityWarning).toMatch(/incomplete upstream fixture/i);
  });
});
