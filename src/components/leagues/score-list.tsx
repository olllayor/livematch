import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { StatusChip } from "@/components/ui/status-chip";
import { SurfaceCard } from "@/components/ui/surface-card";
import type { LeagueScoreItem } from "@/lib/football/types";

export function ScoreList({
  items,
  title,
  emptyLabel,
}: {
  items: LeagueScoreItem[];
  title: string;
  emptyLabel: string;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
            Matchday Pulse
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-[var(--paper)]">{title}</h2>
        </div>
        <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          {items.length} fixtures
        </span>
      </div>

      {items.length === 0 ? (
        <SurfaceCard>
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-6 text-sm text-[var(--muted)]">
            {emptyLabel}
          </div>
        </SurfaceCard>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const content = (
              <SurfaceCard className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {item.tournamentImageUrl ? (
                        <Image
                          src={item.tournamentImageUrl}
                          alt={`${item.league.name} image`}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] object-cover"
                        />
                      ) : null}
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                        {item.league.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <EntityAvatar
                        name={item.homeTeam.name}
                        imageUrl={item.homeTeam.badgeUrl}
                        size="sm"
                        alt={`${item.homeTeam.name} crest`}
                      />
                      <EntityAvatar
                        name={item.awayTeam.name}
                        imageUrl={item.awayTeam.badgeUrl}
                        size="sm"
                        alt={`${item.awayTeam.name} crest`}
                      />
                      <h3 className="text-lg font-semibold text-[var(--paper)]">
                        {item.homeTeam.name}
                        <span className="mx-2 text-[var(--muted)]">vs</span>
                        {item.awayTeam.name}
                      </h3>
                    </div>
                  </div>
                  <StatusChip status={item.status} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--muted-ink)]">
                  <span>{format(new Date(item.kickoffAt), "EEE, MMM d · HH:mm")}</span>
                  <span className="font-semibold text-[var(--paper)]">
                    {item.score.home ?? "–"} : {item.score.away ?? "–"}
                  </span>
                  <span>{item.referee ?? "Referee TBC"}</span>
                </div>
              </SurfaceCard>
            );

            return item.sportsrcMatchId ? (
              <Link
                key={item.scoreMatchId}
                href={`/football/match/${item.sportsrcMatchId}`}
                className="block rounded-3xl focus-visible:ring-0"
              >
                {content}
              </Link>
            ) : (
              <div key={item.scoreMatchId}>{content}</div>
            );
          })}
        </div>
      )}
    </section>
  );
}
