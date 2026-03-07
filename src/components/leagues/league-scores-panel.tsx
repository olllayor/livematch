"use client";

import { useQuery } from "@tanstack/react-query";

import { ScoreList } from "@/components/leagues/score-list";
import { StatusNotice } from "@/components/ui/status-notice";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { LeagueScoresPayload } from "@/lib/football/types";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchLeagueScores(code: string): Promise<QueryState<LeagueScoresPayload>> {
  return unwrapApiResponse(
    await fetchApi<LeagueScoresPayload>(`/api/football/leagues/${code}/scores`),
  );
}

export function LeagueScoresPanel({
  code,
  initialData,
  initialMeta,
}: {
  code: string;
  initialData: LeagueScoresPayload;
  initialMeta: ApiMeta;
}) {
  const query = useQuery({
    queryKey: ["league-scores", code],
    queryFn: () => fetchLeagueScores(code),
    initialData: {
      data: initialData,
      meta: initialMeta,
    },
    refetchInterval: 60_000,
  });

  const state = query.data;
  const payload = state.data;

  return (
    <div className="space-y-8">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        warnings={state.meta.warnings}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <ScoreList
        items={payload.liveMatches}
        title="Live score feed"
        emptyLabel="No live matches are in progress for this league right now."
      />
      <ScoreList
        items={payload.finishedMatches}
        title="Finished fixtures"
        emptyLabel="SportSRC has not published finished fixtures for this league yet."
      />
    </div>
  );
}
