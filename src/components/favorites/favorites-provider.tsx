"use client";

import { useEffect } from "react";

import { ensureFavoritesStoreLoaded } from "@/lib/favorites/store";

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensureFavoritesStoreLoaded();
  }, []);

  return children;
}

