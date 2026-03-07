"use client";

import { useEffect, useSyncExternalStore } from "react";

import {
  ensureFavoritesStoreLoaded,
  getFavoritesStoreServerSnapshot,
  getFavoritesStoreSnapshot,
  subscribeToFavoritesStore,
} from "@/lib/favorites/store";

export function useFavorites() {
  const state = useSyncExternalStore(
    subscribeToFavoritesStore,
    getFavoritesStoreSnapshot,
    getFavoritesStoreServerSnapshot,
  );

  useEffect(() => {
    ensureFavoritesStoreLoaded();
  }, []);

  return state;
}

export function useIsFavoriteCompetition(code: string) {
  const { snapshot } = useFavorites();
  return Boolean(snapshot.competitions[`competition:${code}`]);
}

export function useIsFavoriteClub(
  canonicalClubKey: string,
  sportsrcTeamId?: number | null,
) {
  const { snapshot } = useFavorites();

  return Object.values(snapshot.clubs).some((club) => {
    if (sportsrcTeamId && club.sportsrcTeamId && club.sportsrcTeamId === sportsrcTeamId) {
      return true;
    }

    return club.canonicalClubKey === canonicalClubKey;
  });
}
