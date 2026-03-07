import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";

import { FavoritesPanel } from "@/components/favorites/favorites-panel";
import { FavoritesProvider } from "@/components/favorites/favorites-provider";
import { __resetFavoritesStoreForTests } from "@/lib/favorites/store";
import { FAVORITES_STORAGE_KEY } from "@/lib/favorites/storage";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

describe("FavoritesPanel", () => {
  beforeEach(() => {
    __resetFavoritesStoreForTests();
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders the empty-state message before any favorites exist", () => {
    render(
      <QueryClientProvider client={createQueryClient()}>
        <FavoritesProvider>
          <FavoritesPanel initialLiveMatches={[]} />
        </FavoritesProvider>
      </QueryClientProvider>,
    );

    expect(
      screen.getAllByText(/star leagues or clubs to build your watchlist/i)[0],
    ).toBeInTheDocument();
  });

  it("surfaces favorite live and upcoming fixtures once favorites exist", async () => {
    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        competitions: {
          "competition:PL": {
            kind: "competition",
            key: "competition:PL",
            code: "PL",
            name: "Premier League",
            emblemUrl: null,
            country: "England",
          },
        },
        clubs: {},
        updatedAt: "2026-03-07T00:00:00.000Z",
      }),
    );

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: [
            {
              matchId: "fixture-1",
              title: "Arsenal vs Chelsea",
              sport: "football",
              kickoffAt: "2026-03-07T19:00:00.000Z",
              status: "UPCOMING",
              popular: false,
              posterUrl: null,
              teams: {
                home: {
                  name: "Arsenal",
                  shortName: "Arsenal",
                  teamCode: "ARS",
                  badgeUrl: null,
                  sportsrcTeamId: null,
                  canonicalClubKey: "arsenal",
                },
                away: {
                  name: "Chelsea",
                  shortName: "Chelsea",
                  teamCode: "CHE",
                  badgeUrl: null,
                  sportsrcTeamId: null,
                  canonicalClubKey: "chelsea",
                },
              },
              league: {
                code: "PL",
                name: "Premier League",
                emblemUrl: null,
                country: "England",
              },
              score: null,
              hasStream: false,
              sourceCount: 0,
            },
          ],
          meta: {
            generatedAt: "2026-03-07T00:00:00.000Z",
            stale: false,
            degraded: false,
          },
        }),
        { status: 200 },
      ),
    );

    render(
      <QueryClientProvider client={createQueryClient()}>
        <FavoritesProvider>
          <FavoritesPanel
            initialLiveMatches={[
              {
                scoreMatchId: "score-1",
                sportsrcMatchId: "fixture-2",
                kickoffAt: "2026-03-07T18:00:00.000Z",
                status: "LIVE",
                tournamentImageUrl: null,
                homeTeam: {
                  name: "Liverpool",
                  shortName: "Liverpool",
                  teamCode: "LIV",
                  badgeUrl: null,
                  sportsrcTeamId: 64,
                  canonicalClubKey: "liverpool",
                },
                awayTeam: {
                  name: "Tottenham",
                  shortName: "Tottenham",
                  teamCode: "TOT",
                  badgeUrl: null,
                  sportsrcTeamId: 73,
                  canonicalClubKey: "tottenham",
                },
                score: {
                  home: 2,
                  away: 1,
                  winner: "HOME_TEAM",
                },
                referee: null,
                league: {
                  code: "PL",
                  name: "Premier League",
                  emblemUrl: null,
                  country: "England",
                },
              },
            ]}
          />
        </FavoritesProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Liverpool vs Tottenham")).toBeInTheDocument();
      expect(screen.getByText("Arsenal vs Chelsea")).toBeInTheDocument();
    });
  });
});

