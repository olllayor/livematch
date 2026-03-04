import React from "react";
import { render, screen } from "@testing-library/react";

import { ScoreList } from "@/components/leagues/score-list";
import type { LeagueScoreItem } from "@/lib/football/types";

const items: LeagueScoreItem[] = [
  {
    scoreMatchId: "1",
    sportsrcMatchId: "fixture-1",
    kickoffAt: "2026-03-04T12:00:00Z",
    status: "LIVE",
    tournamentImageUrl: "https://example.com/pl.png",
    homeTeam: {
      name: "Arsenal",
      badgeUrl: "https://example.com/arsenal.png",
    },
    awayTeam: {
      name: "Chelsea",
      badgeUrl: "https://example.com/chelsea.png",
    },
    score: {
      home: 2,
      away: 1,
      winner: "HOME_TEAM",
    },
    referee: "Jane Doe",
    league: {
      code: "PL",
      name: "Premier League",
      emblemUrl: null,
      country: "England",
    },
  },
  {
    scoreMatchId: "2",
    sportsrcMatchId: null,
    kickoffAt: "2026-03-04T15:00:00Z",
    status: "FINISHED",
    tournamentImageUrl: null,
    homeTeam: {
      name: "Roma",
      badgeUrl: null,
    },
    awayTeam: {
      name: "Lazio",
      badgeUrl: null,
    },
    score: {
      home: 1,
      away: 1,
      winner: "DRAW",
    },
    referee: null,
    league: {
      code: "SA",
      name: "Serie A",
      emblemUrl: null,
      country: "Italy",
    },
  },
];

describe("ScoreList", () => {
  it("only links items that have a matched SportSRC fixture id", () => {
    render(
      <ScoreList
        items={items}
        title="Live feed"
        emptyLabel="Nothing to see here."
      />,
    );

    expect(screen.getByRole("link", { name: /arsenal/i })).toHaveAttribute(
      "href",
      "/football/match/fixture-1",
    );
    expect(screen.queryByRole("link", { name: /roma/i })).not.toBeInTheDocument();
    expect(screen.getByAltText(/premier league image/i)).toBeInTheDocument();
    expect(screen.getByAltText(/arsenal crest/i)).toBeInTheDocument();
  });
});
