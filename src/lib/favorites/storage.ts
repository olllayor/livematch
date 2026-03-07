"use client";

import type { FavoritesSnapshot } from "@/lib/favorites/types";

export const FAVORITES_STORAGE_KEY = "livematch:favorites:v1";

export function createEmptyFavoritesSnapshot(): FavoritesSnapshot {
  return {
    version: 1,
    competitions: {},
    clubs: {},
    updatedAt: new Date(0).toISOString(),
  };
}

export function parseFavoritesSnapshot(value: string | null): FavoritesSnapshot {
  if (!value) {
    return createEmptyFavoritesSnapshot();
  }

  try {
    const parsed = JSON.parse(value) as Partial<FavoritesSnapshot> | null;

    if (!parsed || parsed.version !== 1) {
      return createEmptyFavoritesSnapshot();
    }

    return {
      version: 1,
      competitions: parsed.competitions ?? {},
      clubs: parsed.clubs ?? {},
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : createEmptyFavoritesSnapshot().updatedAt,
    };
  } catch {
    return createEmptyFavoritesSnapshot();
  }
}

export function loadFavoritesSnapshot(): FavoritesSnapshot {
  if (typeof window === "undefined") {
    return createEmptyFavoritesSnapshot();
  }

  return parseFavoritesSnapshot(window.localStorage.getItem(FAVORITES_STORAGE_KEY));
}

export function saveFavoritesSnapshot(snapshot: FavoritesSnapshot) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(snapshot));
}

