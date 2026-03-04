"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { ScoreList } from "@/components/leagues/score-list";
import { StatusNotice } from "@/components/ui/status-notice";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { LivePayload } from "@/lib/football/types";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchLiveState(): Promise<QueryState<LivePayload>> {
  return unwrapApiResponse(await fetchApi<LivePayload>("/api/football/live"));
}

export function LiveCenter({
  initialData,
  initialMeta,
}: {
  initialData: LivePayload;
  initialMeta: ApiMeta;
}) {
  const query = useQuery({
    queryKey: ["football-live"],
    queryFn: fetchLiveState,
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
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <section className="rounded-[2.5rem] border border-white/10 bg-[linear-gradient(135deg,rgba(195,255,76,0.12),rgba(15,23,21,0.92))] p-7">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--signal)]">
          Live control room
        </p>
        <h1 className="mt-4 font-display text-5xl text-[var(--paper)] md:text-6xl">
          All currently published football score feeds, one route, one refresh loop.
        </h1>
        <div className="mt-6 flex flex-wrap gap-3">
          {payload.leagues.map((league) => (
            <Link
              key={league.code}
              href={`/football/league/${league.code}`}
              className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-[var(--paper)] transition hover:border-[var(--signal)]"
            >
              {league.code}
            </Link>
          ))}
        </div>
      </section>

      <ScoreList
        items={payload.liveMatches}
        title="Live matches"
        emptyLabel="SportSRC is not currently reporting any live football score feeds."
      />
    </div>
  );
}
