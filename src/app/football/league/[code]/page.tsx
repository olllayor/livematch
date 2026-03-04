import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdSlot } from "@/components/ads/ad-slot";
import { LeagueScoresPanel } from "@/components/leagues/league-scores-panel";
import { LeagueTable } from "@/components/leagues/league-table";
import { AffiliateCTA } from "@/components/monetization/affiliate-cta";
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
        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2.5rem] border border-white/10 bg-[linear-gradient(135deg,rgba(249,242,228,0.08),rgba(15,23,21,0.92))] p-6">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--signal)]">
              League desk
            </p>
            <h1 className="mt-4 font-display text-5xl text-[var(--paper)] md:text-6xl">
              {table.data.league.name}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
              Season {table.data.season.label}. Matchday{" "}
              {table.data.season.currentMatchday ?? "TBC"}. Tables stay on a slower
              cache than live score feeds to keep fan-out controlled.
            </p>
          </div>
          <div className="space-y-6">
            <AffiliateCTA cardId="kit-store" />
            <AdSlot slotId="league-footer" />
          </div>
        </section>

        <LeagueTable table={table.data} />
        <LeagueScoresPanel
          code={code}
          initialData={scores.data}
          initialMeta={scores.meta}
        />
      </div>
    );
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") {
      notFound();
    }

    throw error;
  }
}
