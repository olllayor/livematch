"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "next";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { CompetitionChipRow } from "@/components/favorites/competition-chip-row";
import { ScoreList } from "@/components/leagues/score-list";
import { MultiviewPanel } from "@/components/player/multiview-panel";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { SurfaceCard } from "@/components/ui/surface-card";
import { StatusNotice } from "@/components/ui/status-notice";
import { matchLeagueScoreItemAgainstFavorites } from "@/lib/favorites/matching";
import { useFavorites } from "@/lib/favorites/selectors";
import {
  createMultiviewSelectionState,
  getMultiviewCandidateMatchIds,
  multiviewSelectionReducer,
  resolveMultiviewRouteState,
  withMultiviewSearchParams,
} from "@/lib/football/multiview";
import { fetchApi, unwrapApiResponse } from "@/lib/http/client";
import type { ApiMeta } from "@/lib/http/api-response";
import type { LivePayload, MultiviewPayload } from "@/lib/football/types";

type QueryState<T> = {
  data: T;
  meta: ApiMeta;
};

async function fetchLiveState(): Promise<QueryState<LivePayload>> {
  return unwrapApiResponse(await fetchApi<LivePayload>("/api/football/live"));
}

async function fetchMultiviewState(
  matchIds: string[],
): Promise<QueryState<MultiviewPayload>> {
  const params = new URLSearchParams();
  params.set("matches", matchIds.join(","));
  return unwrapApiResponse(
    await fetchApi<MultiviewPayload>(`/api/football/multiview?${params.toString()}`),
  );
}

export function LiveCenter({
  initialData,
  initialMeta,
}: {
  initialData: LivePayload;
  initialMeta: ApiMeta;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { snapshot } = useFavorites();
  const [viewMode, setViewMode] = useState<"all" | "favorites">("all");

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
  const searchParamsString = searchParams.toString();
  const visibleLiveMatches = useMemo(
    () =>
      viewMode === "favorites"
        ? payload.liveMatches.filter((match) =>
            matchLeagueScoreItemAgainstFavorites(match, snapshot),
          )
        : payload.liveMatches,
    [payload.liveMatches, snapshot, viewMode],
  );
  const multiviewCandidates = useMemo(() => {
    const seen = new Set<string>();

    return visibleLiveMatches.filter((match) => {
      const matchId = match.sportsrcMatchId;

      if (!matchId || seen.has(matchId)) {
        return false;
      }

      seen.add(matchId);
      return true;
    });
  }, [visibleLiveMatches]);
  const candidateMatchIds = useMemo(
    () => getMultiviewCandidateMatchIds(visibleLiveMatches),
    [visibleLiveMatches],
  );
  const routeState = useMemo(
    () =>
      resolveMultiviewRouteState(
        new URLSearchParams(searchParamsString),
        candidateMatchIds,
      ),
    [candidateMatchIds, searchParamsString],
  );
  const currentSelection = useMemo(
    () =>
      createMultiviewSelectionState(
        routeState.selectedMatchIds,
        routeState.mainMatchId,
      ),
    [routeState.mainMatchId, routeState.selectedMatchIds],
  );
  const toRouteWithQuery = useCallback(
    (query: string) => (query ? `${pathname}?${query}` : pathname) as Route,
    [pathname],
  );

  useEffect(() => {
    const canonical = routeState.canonicalParams.toString();

    if (canonical === searchParamsString) {
      return;
    }

    router.replace(toRouteWithQuery(canonical));
  }, [routeState.canonicalParams, router, searchParamsString, toRouteWithQuery]);

  const replaceMultiviewParams = useCallback(
    (
      nextState:
        | ReturnType<typeof createMultiviewSelectionState>
        | null,
    ) => {
      const next = withMultiviewSearchParams(
        new URLSearchParams(searchParamsString),
        nextState,
      );
      const serialized = next.toString();
      router.replace(toRouteWithQuery(serialized));
    },
    [router, searchParamsString, toRouteWithQuery],
  );

  const updateSelection = useCallback(
    (
      action: Parameters<typeof multiviewSelectionReducer>[1],
    ) => {
      if (!currentSelection) {
        return;
      }

      const next = multiviewSelectionReducer(currentSelection, action);
      replaceMultiviewParams(next);
    },
    [currentSelection, replaceMultiviewParams],
  );

  const multiviewQuery = useQuery({
    queryKey: ["football-multiview", routeState.selectedMatchIds.join(",")],
    queryFn: () => fetchMultiviewState(routeState.selectedMatchIds),
    enabled: routeState.enabled,
    refetchInterval: 60_000,
  });

  const multiviewData = multiviewQuery.data?.data;
  const multiviewError =
    multiviewQuery.error instanceof Error ? multiviewQuery.error.message : null;

  return (
    <div className="space-y-8">
      <StatusNotice
        stale={state.meta.stale}
        degraded={state.meta.degraded}
        warnings={state.meta.warnings}
        errorMessage={query.error instanceof Error ? query.error.message : null}
      />

      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
            Live control room
          </p>
          {routeState.canEnable ? (
            <button
              type="button"
              onClick={() => {
                if (routeState.enabled) {
                  replaceMultiviewParams(null);
                  return;
                }

                replaceMultiviewParams(
                  createMultiviewSelectionState(routeState.defaultSelection),
                );
              }}
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-bg)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-fg)]"
            >
              {routeState.enabled ? "Exit Multiview" : "Open Multiview"}
            </button>
          ) : (
            <span className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
              Multiview unlocks with 2+ live matches
            </span>
          )}
        </div>
        <h1 className="text-4xl font-semibold text-[var(--paper)] md:text-5xl">
          Live football, one clear feed.
        </h1>
        {payload.featuredMatch ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              Featured right now
            </p>
            <Link
              href={`/football/match/${payload.featuredMatch.matchId}`}
              className="mt-2 inline-flex items-center gap-3 text-base font-semibold text-[var(--paper)]"
            >
              <EntityAvatar
                name={payload.featuredMatch.teams.home.name}
                imageUrl={payload.featuredMatch.teams.home.badgeUrl}
                size="sm"
              />
              <EntityAvatar
                name={payload.featuredMatch.teams.away.name}
                imageUrl={payload.featuredMatch.teams.away.badgeUrl}
                size="sm"
              />
              <span>{payload.featuredMatch.title}</span>
            </Link>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            <button
              type="button"
              onClick={() => setViewMode("all")}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${viewMode === "all" ? "bg-[var(--surface)] text-[var(--paper)]" : "text-[var(--muted)]"}`}
            >
              All matches
            </button>
            <button
              type="button"
              onClick={() => setViewMode("favorites")}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${viewMode === "favorites" ? "bg-[var(--surface)] text-[var(--paper)]" : "text-[var(--muted)]"}`}
            >
              Favorites only
            </button>
          </div>
          <span className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
            {visibleLiveMatches.length} visible
          </span>
        </div>
        <CompetitionChipRow leagues={payload.leagues} />
      </SurfaceCard>

      {routeState.enabled && currentSelection ? (
        <MultiviewPanel
          selectedMatchIds={currentSelection.selectedMatchIds}
          mainMatchId={currentSelection.mainMatchId}
          candidates={multiviewCandidates}
          items={multiviewData?.items ?? []}
          unavailable={multiviewData?.unavailable ?? []}
          loading={multiviewQuery.isLoading || multiviewQuery.isFetching}
          errorMessage={multiviewError}
          onSetMain={(matchId) => updateSelection({ type: "set-main", matchId })}
          onRemove={(matchId) => updateSelection({ type: "remove", matchId })}
          onMove={(matchId, direction) =>
            updateSelection({ type: "move", matchId, direction })
          }
          onAdd={(matchId) => updateSelection({ type: "add", matchId })}
          onReorder={(fromIndex, toIndex) =>
            updateSelection({ type: "reorder", fromIndex, toIndex })
          }
        />
      ) : null}

      <ScoreList
        items={visibleLiveMatches}
        title="Live matches"
        emptyLabel={
          viewMode === "favorites"
            ? "No live matches involve your saved favorites right now."
            : "SportSRC is not currently reporting any live football score feeds."
        }
      />
    </div>
  );
}
