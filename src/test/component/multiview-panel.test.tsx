import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import { MultiviewPanel } from "@/components/player/multiview-panel";
import type { LeagueScoreItem, MultiviewMatchItem } from "@/lib/football/types";

function buildCandidate(matchId: string, title: string): LeagueScoreItem {
  const [home, away] = title.split(" vs ");

  return {
    scoreMatchId: `score-${matchId}`,
    sportsrcMatchId: matchId,
    kickoffAt: "2026-03-05T18:00:00.000Z",
    status: "LIVE",
    tournamentImageUrl: null,
    homeTeam: {
      name: home ?? "Home",
      badgeUrl: null,
    },
    awayTeam: {
      name: away ?? "Away",
      badgeUrl: null,
    },
    score: {
      home: 0,
      away: 0,
      winner: null,
    },
    referee: null,
    league: {
      code: "PL",
      name: "Premier League",
      emblemUrl: null,
      country: "England",
    },
  };
}

function buildItem(matchId: string, title: string): MultiviewMatchItem {
  const [home, away] = title.split(" vs ");

  return {
    match: {
      matchId,
      title,
      sport: "football",
      kickoffAt: "2026-03-05T18:00:00.000Z",
      status: "LIVE",
      popular: false,
      posterUrl: null,
      teams: {
        home: {
          name: home ?? "Home",
          badgeUrl: null,
        },
        away: {
          name: away ?? "Away",
          badgeUrl: null,
        },
      },
      league: {
        code: "PL",
        name: "Premier League",
        emblemUrl: null,
        country: "England",
      },
      score: {
        home: 0,
        away: 0,
        winner: null,
      },
      hasStream: true,
      sourceCount: 1,
      sources: [
        {
          id: `${matchId}-source`,
          streamNo: 1,
          provider: "echo",
          language: "en",
          hd: true,
          viewers: 1,
          embedUrl: `https://example.com/embed/${matchId}`,
        },
      ],
      selectedSource: {
        id: `${matchId}-source`,
        streamNo: 1,
        provider: "echo",
        language: "en",
        hd: true,
        viewers: 1,
        embedUrl: `https://example.com/embed/${matchId}`,
      },
      disclaimer: "demo",
      dataQualityWarning: null,
    },
    scoreContext: buildCandidate(matchId, title),
  };
}

describe("MultiviewPanel", () => {
  it("supports promoting a tile to main and adding new matches", () => {
    const onSetMain = vi.fn();
    const onRemove = vi.fn();
    const onMove = vi.fn();
    const onAdd = vi.fn();
    const onReorder = vi.fn();

    render(
      <MultiviewPanel
        selectedMatchIds={["m1", "m2"]}
        mainMatchId="m1"
        candidates={[
          buildCandidate("m1", "Alpha vs Beta"),
          buildCandidate("m2", "Gamma vs Delta"),
          buildCandidate("m3", "Roma vs Milan"),
        ]}
        items={[buildItem("m1", "Alpha vs Beta"), buildItem("m2", "Gamma vs Delta")]}
        unavailable={[]}
        loading={false}
        errorMessage={null}
        onSetMain={onSetMain}
        onRemove={onRemove}
        onMove={onMove}
        onAdd={onAdd}
        onReorder={onReorder}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /make main/i }));
    expect(onSetMain).toHaveBeenCalledWith("m2");

    const removeButtons = screen.getAllByRole("button", { name: /remove/i });
    expect(removeButtons[0]).toBeDisabled();

    fireEvent.click(screen.getByText("Add match"));
    fireEvent.click(screen.getByRole("button", { name: /roma vs milan/i }));
    expect(onAdd).toHaveBeenCalledWith("m3");
  });

  it("emits reorder callbacks via drag and drop", () => {
    const onReorder = vi.fn();

    render(
      <MultiviewPanel
        selectedMatchIds={["m1", "m2", "m3"]}
        mainMatchId="m1"
        candidates={[
          buildCandidate("m1", "Alpha vs Beta"),
          buildCandidate("m2", "Gamma vs Delta"),
          buildCandidate("m3", "Roma vs Milan"),
        ]}
        items={[
          buildItem("m1", "Alpha vs Beta"),
          buildItem("m2", "Gamma vs Delta"),
          buildItem("m3", "Roma vs Milan"),
        ]}
        unavailable={[]}
        loading={false}
        errorMessage={null}
        onSetMain={vi.fn()}
        onRemove={vi.fn()}
        onMove={vi.fn()}
        onAdd={vi.fn()}
        onReorder={onReorder}
      />,
    );

    const alphaButtons = screen.getAllByRole("button", { name: /alpha vs beta/i });
    const romaButtons = screen.getAllByRole("button", { name: /roma vs milan/i });
    const source = alphaButtons[alphaButtons.length - 1]?.closest(
      "[draggable='true']",
    );
    const target = romaButtons[romaButtons.length - 1]?.closest(
      "[draggable='true']",
    );

    if (!source || !target) {
      throw new Error("Expected draggable tiles");
    }

    fireEvent.dragStart(source);
    fireEvent.dragOver(target);
    fireEvent.drop(target);

    expect(onReorder).toHaveBeenCalledWith(0, 2);
  });
});
