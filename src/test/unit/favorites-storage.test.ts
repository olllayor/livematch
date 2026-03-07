import {
  FAVORITES_STORAGE_KEY,
  createEmptyFavoritesSnapshot,
  loadFavoritesSnapshot,
  parseFavoritesSnapshot,
  saveFavoritesSnapshot,
} from "@/lib/favorites/storage";

describe("favorites storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("falls back to an empty snapshot when storage is invalid", () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, "{not-json");

    expect(loadFavoritesSnapshot()).toEqual(createEmptyFavoritesSnapshot());
    expect(parseFavoritesSnapshot(JSON.stringify({ version: 2 }))).toEqual(
      createEmptyFavoritesSnapshot(),
    );
  });

  it("round-trips persisted favorites snapshots", () => {
    const snapshot = {
      version: 1 as const,
      competitions: {
        "competition:PL": {
          kind: "competition" as const,
          key: "competition:PL" as const,
          code: "PL",
          name: "Premier League",
          emblemUrl: null,
          country: "England",
        },
      },
      clubs: {},
      updatedAt: "2026-03-07T00:00:00.000Z",
    };

    saveFavoritesSnapshot(snapshot);

    expect(loadFavoritesSnapshot()).toEqual(snapshot);
  });
});

