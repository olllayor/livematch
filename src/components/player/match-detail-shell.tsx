"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

import { MatchGrid } from "@/components/matches/match-grid";
import { StreamPlayer } from "@/components/player/stream-player";
import { StatusNotice } from "@/components/ui/status-notice";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { MatchPayload } from "@/lib/football/types";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchMatchState(matchId: string): Promise<QueryState<MatchPayload>> {
  return unwrapApiResponse(
    await fetchApi<MatchPayload>(`/api/football/matches/${matchId}`),
  );
}

export function MatchDetailShell({
  matchId,
  initialData,
  initialMeta,
}: {
  matchId: string;
  initialData: MatchPayload;
  initialMeta: ApiMeta;
}) {
  const query = useQuery({
    queryKey: ["match-detail", matchId],
    queryFn: () => fetchMatchState(matchId),
    initialData: {
      data: initialData,
      meta: initialMeta,
    },
    refetchInterval: 60_000,
  });

  const state = query.data;
  const payload = state.data;
  const { match, scoreContext, relatedMatches } = payload;

  return (
    <div className="space-y-8">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <div className="rounded-[2.5rem] border border-white/10 bg-[rgba(15,23,21,0.86)] p-6">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--signal)]">
              Match page
            </p>
            <h1 className="mt-3 font-display text-5xl text-[var(--paper)]">
              {match.title}
            </h1>
            <div className="mt-5 flex flex-wrap gap-4 text-sm text-[var(--muted)]">
              <span>{format(new Date(match.kickoffAt), "EEE, MMM d · HH:mm")}</span>
              <span>{match.league?.name ?? "Football feed"}</span>
              <span>{match.status}</span>
            </div>
          </div>
          <StreamPlayer match={match} />
        </div>

        <aside className="space-y-5">
          <div className="rounded-[2rem] border border-white/10 bg-[rgba(249,242,228,0.06)] p-5">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
              Score context
            </p>
            <h2 className="mt-2 font-display text-3xl text-[var(--paper)]">
              {scoreContext
                ? `${scoreContext.score.home ?? "–"} : ${scoreContext.score.away ?? "–"}`
                : "Awaiting linked score feed"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {scoreContext
                ? `Linked from ${scoreContext.league.name}. Referee: ${scoreContext.referee ?? "TBC"}.`
                : "This match page is live even when SportSRC score reconciliation cannot safely link the fixture to a league feed."}
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-black/10 p-5 text-sm leading-6 text-[var(--muted)]">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
              Legal note
            </p>
            <p className="mt-3">{match.disclaimer}</p>
          </div>
        </aside>
      </section>

      <MatchGrid
        matches={relatedMatches}
        eyebrow="Around this kickoff window"
        title="Related watch pages"
      />
    </div>
  );
}
