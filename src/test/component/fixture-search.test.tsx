import React from "react";
import { render, screen } from "@testing-library/react";

import { FixtureSearch } from "@/components/search/fixture-search";
import type { EnrichedMatchCard } from "@/lib/football/types";

const fixtures: EnrichedMatchCard[] = [
  {
    matchId: "fixture-1",
    title: "Arsenal vs Chelsea",
    sport: "football",
    kickoffAt: "2026-03-04T12:00:00Z",
    status: "LIVE",
    popular: true,
    posterUrl: null,
    teams: {
      home: { name: "Arsenal", badgeUrl: null },
      away: { name: "Chelsea", badgeUrl: null },
    },
    league: null,
    score: null,
    hasStream: false,
    sourceCount: 0,
  },
];

describe("FixtureSearch", () => {
  it("renders a labeled search field with safer form attributes", () => {
    render(<FixtureSearch fixtures={fixtures} />);

    const input = screen.getByLabelText(/search fixtures/i);
    expect(input).toHaveAttribute("name", "fixture-search");
    expect(input).toHaveAttribute("autocomplete", "off");
    expect(input).toHaveAttribute("placeholder", "Search club or fixture…");
  });
});
