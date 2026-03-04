import { AppError } from "@/lib/http/errors";
import { getFootballMultiviewPayload } from "@/lib/football/service";
import { aggregateLeagueScores } from "@/lib/football/aggregate-live";
import { getIdentityDirectory } from "@/lib/football/identity-directory";
import {
  getFootballLeagues,
  getFootballMatchDetail,
  getFootballMatches,
} from "@/lib/sportsrc/client";

vi.mock("server-only", () => ({}));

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
    id: "m1",
    title: "Alpha vs Beta",
    category: "football",
    date: Date.parse("2026-03-05T18:00:00Z"),
    popular: false,
    poster: "https://example.com/poster-1.png",
    teams: {
      home: { name: "Alpha", badge: null },
      away: { name: "Beta", badge: null },
    },
  },
  {
    id: "m2",
    title: "Gamma vs Delta",
    category: "football",
    date: Date.parse("2026-03-05T19:00:00Z"),
    popular: false,
    poster: "https://example.com/poster-2.png",
    teams: {
      home: { name: "Gamma", badge: null },
      away: { name: "Delta", badge: null },
    },
  },
  {
    id: "m3",
    title: "Epsilon vs Zeta",
    category: "football",
    date: Date.parse("2026-03-05T20:00:00Z"),
    popular: false,
    poster: "https://example.com/poster-3.png",
    teams: {
      home: { name: "Epsilon", badge: null },
      away: { name: "Zeta", badge: null },
    },
  },
];

function buildDetail(matchId: string, title: string) {
  return {
    id: matchId,
    title,
    category: "football",
    date: Date.parse("2026-03-05T18:00:00Z"),
    popular: false,
    poster: null,
    teams: {
      home: { name: title.split(" vs ")[0] ?? "Home", badge: null },
      away: { name: title.split(" vs ")[1] ?? "Away", badge: null },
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

describe("getFootballMultiviewPayload", () => {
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
      liveMatches: [
        {
          scoreMatchId: "score-1",
          sportsrcMatchId: "m1",
          kickoffAt: "2026-03-05T18:00:00.000Z",
          status: "LIVE",
          tournamentImageUrl: null,
          homeTeam: { name: "Alpha", badgeUrl: null },
          awayTeam: { name: "Beta", badgeUrl: null },
          score: { home: 1, away: 0, winner: "HOME_TEAM" },
          referee: null,
          league: {
            code: "PL",
            name: "Premier League",
            emblemUrl: null,
            country: "England",
          },
        },
      ],
      finishedMatches: [],
    } as never);
    mockedGetIdentityDirectory.mockResolvedValue({
      degraded: false,
      directory: {
        leaguesByCode: {
          PL: {
            code: "PL",
            name: "Premier League",
            emblemUrl: null,
            country: "England",
          },
        },
        teamBadgeByName: {},
      },
      stale: false,
      upstreamLastUpdated: "2026-03-05T18:00:00.000Z",
    } as never);
  });

  it("returns ordered match items, caps ids to four, and reports unavailable entries", async () => {
    mockedGetFootballMatchDetail.mockImplementation(async (matchId) => {
      if (matchId === "m1") {
        return buildDetail("m1", "Alpha vs Beta") as never;
      }

      if (matchId === "m2") {
        throw new AppError("NOT_FOUND", "m2 missing", 404);
      }

      if (matchId === "m3") {
        return buildDetail("m3", "Epsilon vs Zeta") as never;
      }

      throw new AppError("UPSTREAM_UNAVAILABLE", "m4 down", 503);
    });

    const payload = await getFootballMultiviewPayload([
      "m1",
      "m2",
      "m3",
      "m4",
      "m5",
      "m1",
    ]);

    expect(payload.data.items.map((item) => item.match.matchId)).toEqual([
      "m1",
      "m3",
    ]);
    expect(payload.data.unavailable).toEqual([
      {
        matchId: "m2",
        reason: "NOT_FOUND",
        message: "m2 missing",
      },
      {
        matchId: "m4",
        reason: "UPSTREAM_UNAVAILABLE",
        message: "m4 down",
      },
    ]);
    expect(payload.meta.degraded).toBe(true);
    expect(mockedGetFootballMatchDetail).toHaveBeenCalledTimes(4);
  });
});
