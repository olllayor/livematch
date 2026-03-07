import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { FavoriteCompetitionButton } from "@/components/favorites/favorite-competition-button";
import { FavoritesProvider } from "@/components/favorites/favorites-provider";
import { __resetFavoritesStoreForTests } from "@/lib/favorites/store";
import { FAVORITES_STORAGE_KEY } from "@/lib/favorites/storage";

describe("FavoriteCompetitionButton", () => {
  beforeEach(() => {
    __resetFavoritesStoreForTests();
    window.localStorage.clear();
  });

  it("toggles persisted competition favorites and updates aria state", async () => {
    render(
      <FavoritesProvider>
        <FavoriteCompetitionButton
          league={{
            code: "PL",
            name: "Premier League",
            emblemUrl: null,
            country: "England",
          }}
        />
      </FavoritesProvider>,
    );

    const button = await screen.findByRole("button", {
      name: /add premier league to favorites/i,
    });

    expect(button).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(button);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /remove premier league from favorites/i }),
      ).toHaveAttribute("aria-pressed", "true");
    });

    expect(window.localStorage.getItem(FAVORITES_STORAGE_KEY)).toContain(
      "competition:PL",
    );
  });
});
