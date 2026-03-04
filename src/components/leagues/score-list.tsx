import { format } from "date-fns";
import Link from "next/link";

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
          <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
            Matchday Pulse
          </p>
          <h2 className="mt-2 font-display text-4xl text-[var(--paper)]">
            {title}
          </h2>
        </div>
        <span className="text-xs uppercase tracking-[0.28em] text-[var(--signal)]">
          {items.length} fixtures
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-white/12 p-6 text-sm text-[var(--muted)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const content = (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--muted)]">
                      {item.league.name}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-[var(--paper)]">
                      {item.homeTeam.name}
                      <span className="mx-2 text-[var(--signal)]">vs</span>
                      {item.awayTeam.name}
                    </h3>
                  </div>
                  <div className="rounded-full border border-[var(--line)] px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-[var(--paper)]">
                    {item.status}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm text-[var(--muted)]">
                  <span>
                    {format(new Date(item.kickoffAt), "EEE, MMM d · HH:mm")}
                  </span>
                  <span className="font-semibold text-[var(--paper)]">
                    {item.score.home ?? "–"} : {item.score.away ?? "–"}
                  </span>
                  <span>{item.referee ?? "Referee TBC"}</span>
                </div>
              </>
            );

            const className =
              "block rounded-[1.75rem] border border-white/10 bg-[rgba(15,23,21,0.62)] p-5 transition hover:border-[var(--signal)]";

            return item.sportsrcMatchId ? (
              <Link
                key={item.scoreMatchId}
                href={`/football/match/${item.sportsrcMatchId}`}
                className={className}
              >
                {content}
              </Link>
            ) : (
              <div key={item.scoreMatchId} className={className}>
                {content}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
