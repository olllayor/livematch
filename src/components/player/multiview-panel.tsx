"use client";

import { format } from "date-fns";
import { useMemo, useState } from "react";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { StatusChip } from "@/components/ui/status-chip";
import { SurfaceCard } from "@/components/ui/surface-card";
import { MAX_MULTIVIEW_MATCHES, MIN_MULTIVIEW_MATCHES } from "@/lib/football/multiview";
import type {
  LeagueScoreItem,
  MultiviewMatchItem,
  MultiviewUnavailableItem,
} from "@/lib/football/types";

function applyAudioHints(embedUrl: string, isMain: boolean) {
  try {
    const url = new URL(embedUrl);
    url.searchParams.set("autoplay", "1");
    url.searchParams.set("playsinline", "1");

    if (isMain) {
      url.searchParams.delete("muted");
      url.searchParams.delete("mute");
      url.searchParams.delete("volume");
    } else {
      url.searchParams.set("muted", "1");
      url.searchParams.set("mute", "1");
      url.searchParams.set("volume", "0");
    }

    return url.toString();
  } catch {
    return embedUrl;
  }
}

function gridClassName(selectedCount: number) {
  if (selectedCount === 2) {
    return "hidden gap-4 md:grid md:grid-cols-3";
  }

  if (selectedCount === 3) {
    return "hidden gap-4 md:grid md:grid-cols-2";
  }

  return "hidden gap-4 md:grid md:grid-cols-2";
}

function tileClassName(selectedCount: number, isMain: boolean) {
  if (selectedCount === 2) {
    return isMain ? "md:col-span-2" : "md:col-span-1";
  }

  if (selectedCount === 3) {
    return isMain ? "md:col-span-2" : "md:col-span-1";
  }

  return "md:col-span-1";
}

function scoreLabel(match: LeagueScoreItem | null | undefined) {
  if (!match) {
    return "– : –";
  }

  return `${match.score.home ?? "–"} : ${match.score.away ?? "–"}`;
}

type TileFrameProps = {
  matchId: string;
  title: string;
  kickoffAt: string;
  status: LeagueScoreItem["status"];
  leagueName: string;
  homeName: string;
  awayName: string;
  homeBadgeUrl: string | null;
  awayBadgeUrl: string | null;
  scoreText: string;
  streamUrl: string | null;
  isMain: boolean;
  canRemove: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  selectedCount: number;
  isUnavailable: boolean;
  unavailableMessage: string | null;
  onSetMain: (matchId: string) => void;
  onRemove: (matchId: string) => void;
  onMove: (matchId: string, direction: "left" | "right") => void;
  onDragStart: (matchId: string) => void;
  onDropOn: (targetMatchId: string) => void;
};

function TileFrame({
  matchId,
  title,
  kickoffAt,
  status,
  leagueName,
  homeName,
  awayName,
  homeBadgeUrl,
  awayBadgeUrl,
  scoreText,
  streamUrl,
  isMain,
  canRemove,
  canMoveLeft,
  canMoveRight,
  selectedCount,
  isUnavailable,
  unavailableMessage,
  onSetMain,
  onRemove,
  onMove,
  onDragStart,
  onDropOn,
}: TileFrameProps) {
  return (
    <SurfaceCard
      className={`space-y-4 ${tileClassName(selectedCount, isMain)} ${
        isMain ? "ring-2 ring-[var(--accent-border)]" : ""
      }`}
    >
      <div
        className="space-y-4"
        draggable
        onDragStart={() => onDragStart(matchId)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          onDropOn(matchId);
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {leagueName}
            </p>
            <button
              type="button"
              onClick={() => onSetMain(matchId)}
              className="flex items-center gap-2 text-left text-lg font-semibold text-[var(--paper)]"
            >
              <EntityAvatar
                name={homeName}
                imageUrl={homeBadgeUrl}
                size="sm"
                alt={`${homeName} crest`}
              />
              <EntityAvatar
                name={awayName}
                imageUrl={awayBadgeUrl}
                size="sm"
                alt={`${awayName} crest`}
              />
              <span>{title}</span>
            </button>
            <div className="flex flex-wrap gap-2 text-xs text-[var(--muted-ink)]">
              <span>{format(new Date(kickoffAt), "EEE, MMM d · HH:mm")}</span>
              <span>{scoreText}</span>
              {isMain ? (
                <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-bg)] px-2 py-1 text-[var(--accent-fg)]">
                  Audio focus
                </span>
              ) : null}
            </div>
          </div>
          <StatusChip status={status} />
        </div>

        {isUnavailable ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm text-[var(--muted)]">
            {unavailableMessage ?? "This match stream is temporarily unavailable."}
          </div>
        ) : streamUrl ? (
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-black">
            <iframe
              key={`${matchId}-${isMain ? "main" : "aux"}`}
              title={`${title} stream`}
              src={applyAudioHints(streamUrl, isMain)}
              className="aspect-video w-full"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm text-[var(--muted)]">
            Loading stream data for this tile.
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {!isMain ? (
          <button
            type="button"
            onClick={() => onSetMain(matchId)}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)] hover:border-[var(--accent-border)] hover:text-[var(--accent-fg)]"
          >
            Make main
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onMove(matchId, "left")}
          disabled={!canMoveLeft}
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Move left
        </button>
        <button
          type="button"
          onClick={() => onMove(matchId, "right")}
          disabled={!canMoveRight}
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Move right
        </button>
        <button
          type="button"
          onClick={() => onRemove(matchId)}
          disabled={!canRemove}
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Remove
        </button>
      </div>
    </SurfaceCard>
  );
}

export function MultiviewPanel({
  selectedMatchIds,
  mainMatchId,
  candidates,
  items,
  unavailable,
  loading,
  errorMessage,
  onSetMain,
  onRemove,
  onMove,
  onAdd,
  onReorder,
}: {
  selectedMatchIds: string[];
  mainMatchId: string;
  candidates: LeagueScoreItem[];
  items: MultiviewMatchItem[];
  unavailable: MultiviewUnavailableItem[];
  loading: boolean;
  errorMessage: string | null;
  onSetMain: (matchId: string) => void;
  onRemove: (matchId: string) => void;
  onMove: (matchId: string, direction: "left" | "right") => void;
  onAdd: (matchId: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const candidateMap = useMemo(
    () => new Map(candidates.map((candidate) => [candidate.sportsrcMatchId, candidate])),
    [candidates],
  );
  const itemMap = useMemo(
    () => new Map(items.map((item) => [item.match.matchId, item])),
    [items],
  );
  const unavailableMap = useMemo(
    () => new Map(unavailable.map((item) => [item.matchId, item])),
    [unavailable],
  );

  const addableMatches = candidates.filter(
    (candidate) =>
      candidate.sportsrcMatchId &&
      !selectedMatchIds.includes(candidate.sportsrcMatchId),
  );
  const canAddMore = selectedMatchIds.length < MAX_MULTIVIEW_MATCHES;

  return (
    <section className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--soft-shadow)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
            Multiview
          </p>
          <h2 className="text-3xl font-semibold text-[var(--paper)]">
            Watch up to four live matches
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Audio follows the selected tile. Secondary streams may ignore mute
            parameters depending on provider support.
          </p>
        </div>
        <div className="text-right text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
          {selectedMatchIds.length} / {MAX_MULTIVIEW_MATCHES} selected
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-sm text-[var(--muted)]">
          {errorMessage}
        </div>
      ) : null}

      <div className="md:hidden">
        {selectedMatchIds.map((matchId) => {
          if (matchId !== mainMatchId) {
            return null;
          }

          const item = itemMap.get(matchId);
          const fallback = candidateMap.get(matchId) ?? null;
          const unavailableItem = unavailableMap.get(matchId) ?? null;
          const status = item?.match.status ?? fallback?.status ?? "UNKNOWN";
          const scoreContext = item?.scoreContext ?? fallback ?? null;

          return (
            <TileFrame
              key={`${matchId}-mobile-main`}
              matchId={matchId}
              title={item?.match.title ?? `${fallback?.homeTeam.name ?? "Home"} vs ${fallback?.awayTeam.name ?? "Away"}`}
              kickoffAt={item?.match.kickoffAt ?? fallback?.kickoffAt ?? new Date().toISOString()}
              status={status}
              leagueName={item?.match.league?.name ?? fallback?.league.name ?? "Football"}
              homeName={item?.match.teams.home.name ?? fallback?.homeTeam.name ?? "Home side"}
              awayName={item?.match.teams.away.name ?? fallback?.awayTeam.name ?? "Away side"}
              homeBadgeUrl={item?.match.teams.home.badgeUrl ?? fallback?.homeTeam.badgeUrl ?? null}
              awayBadgeUrl={item?.match.teams.away.badgeUrl ?? fallback?.awayTeam.badgeUrl ?? null}
              scoreText={scoreLabel(scoreContext)}
              streamUrl={item?.match.selectedSource?.embedUrl ?? null}
              isMain
              canRemove={selectedMatchIds.length > MIN_MULTIVIEW_MATCHES}
              canMoveLeft={false}
              canMoveRight={false}
              selectedCount={selectedMatchIds.length}
              isUnavailable={Boolean(unavailableItem)}
              unavailableMessage={unavailableItem?.message ?? null}
              onSetMain={onSetMain}
              onRemove={onRemove}
              onMove={onMove}
              onDragStart={() => {
                // Mobile layout uses button controls rather than drag-and-drop.
              }}
              onDropOn={() => {
                // Mobile layout uses button controls rather than drag-and-drop.
              }}
            />
          );
        })}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {selectedMatchIds.map((matchId) => {
            const item = itemMap.get(matchId);
            const fallback = candidateMap.get(matchId) ?? null;
            const label = item?.match.title ?? `${fallback?.homeTeam.name ?? "Match"} vs ${fallback?.awayTeam.name ?? ""}`;
            const isMain = matchId === mainMatchId;

            return (
              <button
                key={`${matchId}-strip`}
                type="button"
                onClick={() => onSetMain(matchId)}
                className={`min-w-[180px] rounded-2xl border px-3 py-3 text-left ${
                  isMain
                    ? "border-[var(--accent-border)] bg-[var(--accent-bg)]"
                    : "border-[var(--border)] bg-[var(--surface-muted)]"
                }`}
              >
                <div className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                  {isMain ? "Main" : "Tap for audio"}
                </div>
                <div className="mt-1 line-clamp-2 text-sm font-semibold text-[var(--paper)]">
                  {label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className={gridClassName(selectedMatchIds.length)}>
        {selectedMatchIds.map((matchId, index) => {
          const item = itemMap.get(matchId);
          const fallback = candidateMap.get(matchId) ?? null;
          const unavailableItem = unavailableMap.get(matchId) ?? null;
          const status = item?.match.status ?? fallback?.status ?? "UNKNOWN";
          const scoreContext = item?.scoreContext ?? fallback ?? null;

          return (
            <TileFrame
              key={matchId}
              matchId={matchId}
              title={item?.match.title ?? `${fallback?.homeTeam.name ?? "Home"} vs ${fallback?.awayTeam.name ?? "Away"}`}
              kickoffAt={item?.match.kickoffAt ?? fallback?.kickoffAt ?? new Date().toISOString()}
              status={status}
              leagueName={item?.match.league?.name ?? fallback?.league.name ?? "Football"}
              homeName={item?.match.teams.home.name ?? fallback?.homeTeam.name ?? "Home side"}
              awayName={item?.match.teams.away.name ?? fallback?.awayTeam.name ?? "Away side"}
              homeBadgeUrl={item?.match.teams.home.badgeUrl ?? fallback?.homeTeam.badgeUrl ?? null}
              awayBadgeUrl={item?.match.teams.away.badgeUrl ?? fallback?.awayTeam.badgeUrl ?? null}
              scoreText={scoreLabel(scoreContext)}
              streamUrl={item?.match.selectedSource?.embedUrl ?? null}
              isMain={matchId === mainMatchId}
              canRemove={selectedMatchIds.length > MIN_MULTIVIEW_MATCHES}
              canMoveLeft={index > 0}
              canMoveRight={index < selectedMatchIds.length - 1}
              selectedCount={selectedMatchIds.length}
              isUnavailable={Boolean(unavailableItem)}
              unavailableMessage={unavailableItem?.message ?? null}
              onSetMain={onSetMain}
              onRemove={onRemove}
              onMove={onMove}
              onDragStart={(dragMatchId) => setDraggingId(dragMatchId)}
              onDropOn={(targetMatchId) => {
                if (!draggingId) {
                  return;
                }

                const fromIndex = selectedMatchIds.indexOf(draggingId);
                const toIndex = selectedMatchIds.indexOf(targetMatchId);

                if (fromIndex !== -1 && toIndex !== -1) {
                  onReorder(fromIndex, toIndex);
                }

                setDraggingId(null);
              }}
            />
          );
        })}
      </div>

      <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
        <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--paper)]">
          Add match
        </summary>
        <div className="mt-3 grid gap-2">
          {addableMatches.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              No additional live matches are available right now.
            </p>
          ) : (
            addableMatches.map((match) => {
              if (!match.sportsrcMatchId) {
                return null;
              }

              return (
                <button
                  key={match.sportsrcMatchId}
                  type="button"
                  onClick={() => onAdd(match.sportsrcMatchId!)}
                  disabled={!canAddMore}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-sm text-[var(--paper)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="line-clamp-1">
                    {match.homeTeam.name} vs {match.awayTeam.name}
                  </span>
                  <StatusChip status={match.status} />
                </button>
              );
            })
          )}
        </div>
      </details>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Refreshing multiview tiles…</p>
      ) : null}
    </section>
  );
}
