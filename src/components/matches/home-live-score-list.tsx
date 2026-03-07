"use client";

import { useQuery } from "@tanstack/react-query";

import { ScoreList } from "@/components/leagues/score-list";
import { StatusNotice } from "@/components/ui/status-notice";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { LivePayload, LeagueScoreItem } from "@/lib/football/types";
import type { ApiMeta } from "@/lib/http/api-response";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchLiveMatchesState(): Promise<QueryState<LeagueScoreItem[]>> {
  const response = unwrapApiResponse(await fetchApi<LivePayload>("/api/football/live"));

  return {
    data: response.data.liveMatches,
    meta: response.meta,
  };
}

export function HomeLiveScoreList({
  initialItems,
  initialMeta,
}: {
  initialItems: LeagueScoreItem[];
  initialMeta: ApiMeta;
}) {
  const query = useQuery({
    queryKey: ["football-home-live"],
    queryFn: fetchLiveMatchesState,
    initialData: {
      data: initialItems,
      meta: initialMeta,
    },
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });

  const state = query.data;

  return (
    <div className="space-y-4">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        warnings={state.meta.warnings}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />
      <ScoreList
        items={state.data}
        title="Live now"
        emptyLabel="No live matches are published right now. Upcoming match hubs are available below."
      />
    </div>
  );
}
