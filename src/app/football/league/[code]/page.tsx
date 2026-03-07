import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdSlot } from "@/components/ads/ad-slot";
import { FavoriteCompetitionButton } from "@/components/favorites/favorite-competition-button";
import { LeagueScoresPanel } from "@/components/leagues/league-scores-panel";
import { LeagueTable } from "@/components/leagues/league-table";
import { AffiliateCTA } from "@/components/monetization/affiliate-cta";
import { SurfaceCard } from "@/components/ui/surface-card";
import {
  getFootballLeagueScoresPayload,
  getFootballLeagueTablePayload,
} from "@/lib/football/service";
import { isAppError } from "@/lib/http/errors";
import { createLeagueMetadata } from "@/lib/seo/metadata";

type LeaguePageProps = {
  params: Promise<{
    code: string;
  }>;
};

export async function generateMetadata({
  params,
}: LeaguePageProps): Promise<Metadata> {
  const { code } = await params;

  try {
    const table = await getFootballLeagueTablePayload(code);
    return createLeagueMetadata(table.data.league);
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") {
      return {
        title: "League not found",
      };
    }

    throw error;
  }
}

export default async function FootballLeaguePage({ params }: LeaguePageProps) {
  const { code } = await params;

  try {
    const [table, scores] = await Promise.all([
      getFootballLeagueTablePayload(code),
      getFootballLeagueScoresPayload(code),
    ]);

    return (
      <div className="space-y-8">
        <section>
          <SurfaceCard>
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              League desk
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-4xl font-semibold text-[var(--paper)] md:text-5xl">
                {table.data.league.name}
              </h1>
              <FavoriteCompetitionButton league={table.data.league} />
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted-ink)]">
              Season {table.data.season.label}. Matchday{" "}
              {table.data.season.currentMatchday ?? "TBC"}. Tables stay on a slower
              cache than live score feeds to keep fan-out controlled.
            </p>
          </SurfaceCard>
        </section>

        <LeagueTable table={table.data} />
        <LeagueScoresPanel
          code={code}
          initialData={scores.data}
          initialMeta={scores.meta}
        />

        <section className="grid gap-5 md:grid-cols-2">
          <AffiliateCTA cardId="kit-store" />
          <AdSlot slotId="league-footer" />
        </section>
      </div>
    );
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") {
      notFound();
    }

    throw error;
  }
}
