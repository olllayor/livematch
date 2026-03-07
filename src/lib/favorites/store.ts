"use client";

import { startTransition } from "react";

import { buildFavoriteClub, buildFavoriteCompetition } from "@/lib/favorites/keys";
import {
  FAVORITES_STORAGE_KEY,
  createEmptyFavoritesSnapshot,
  loadFavoritesSnapshot,
  saveFavoritesSnapshot,
} from "@/lib/favorites/storage";
import type { FavoritesSnapshot } from "@/lib/favorites/types";
import type { LeagueSummary, TeamSummary } from "@/lib/football/types";

type FavoritesStoreState = {
  hydrated: boolean;
  snapshot: FavoritesSnapshot;
};

const listeners = new Set<() => void>();

let state: FavoritesStoreState = {
  hydrated: false,
  snapshot: createEmptyFavoritesSnapshot(),
};

function emitChange() {
  listeners.forEach((listener) => listener());
}

function setState(nextState: FavoritesStoreState) {
  state = nextState;
  emitChange();
}

function buildStoredSnapshot(
  updater: (snapshot: FavoritesSnapshot) => FavoritesSnapshot,
) {
  const nextSnapshot = updater(state.snapshot);

  return {
    hydrated: true,
    snapshot: {
      ...nextSnapshot,
      updatedAt: new Date().toISOString(),
    },
  };
}

let initialized = false;

export function ensureFavoritesStoreLoaded() {
  if (typeof window === "undefined" || initialized) {
    return;
  }

  initialized = true;
  setState({
    hydrated: true,
    snapshot: loadFavoritesSnapshot(),
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== FAVORITES_STORAGE_KEY) {
      return;
    }

    setState({
      hydrated: true,
      snapshot: loadFavoritesSnapshot(),
    });
  });
}

export function subscribeToFavoritesStore(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getFavoritesStoreSnapshot() {
  return state;
}

export function getFavoritesStoreServerSnapshot() {
  return {
    hydrated: false,
    snapshot: createEmptyFavoritesSnapshot(),
  };
}

export function toggleFavoriteCompetition(league: LeagueSummary) {
  ensureFavoritesStoreLoaded();

  startTransition(() => {
    const favorite = buildFavoriteCompetition(league);
    const nextState = buildStoredSnapshot((snapshot) => {
      const competitions = { ...snapshot.competitions };

      if (competitions[favorite.key]) {
        delete competitions[favorite.key];
      } else {
        competitions[favorite.key] = favorite;
      }

      return {
        ...snapshot,
        competitions,
      };
    });

    saveFavoritesSnapshot(nextState.snapshot);
    setState(nextState);
  });
}

export function toggleFavoriteClub(
  team: TeamSummary,
  context?: {
    competitionCode?: string | null;
  },
) {
  ensureFavoritesStoreLoaded();

  startTransition(() => {
    const favorite = buildFavoriteClub(team, context);
    const nextState = buildStoredSnapshot((snapshot) => {
      const clubs = { ...snapshot.clubs };

      if (clubs[favorite.key]) {
        delete clubs[favorite.key];
      } else {
        clubs[favorite.key] = favorite;
      }

      return {
        ...snapshot,
        clubs,
      };
    });

    saveFavoritesSnapshot(nextState.snapshot);
    setState(nextState);
  });
}

export function __resetFavoritesStoreForTests() {
  initialized = false;
  state = {
    hydrated: false,
    snapshot: createEmptyFavoritesSnapshot(),
  };
  listeners.clear();
}
