import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MatchDetailShell } from "@/components/player/match-detail-shell";
import { getFootballMatchPayload } from "@/lib/football/service";
import { isAppError } from "@/lib/http/errors";
import { buildSportsEventJsonLd } from "@/lib/seo/jsonld";
import { createMatchMetadata } from "@/lib/seo/metadata";

type MatchPageProps = {
  params: Promise<{
    matchId: string;
  }>;
};

export async function generateMetadata({
  params,
}: MatchPageProps): Promise<Metadata> {
  const { matchId } = await params;

  try {
    const payload = await getFootballMatchPayload(matchId);
    return createMatchMetadata(payload.data.match);
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") {
      return {
        title: "Match not found",
      };
    }

    throw error;
  }
}

export default async function FootballMatchPage({ params }: MatchPageProps) {
  const { matchId } = await params;

  try {
    const payload = await getFootballMatchPayload(matchId);
    const jsonLd = buildSportsEventJsonLd(payload.data.match);

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <MatchDetailShell
          matchId={matchId}
          initialData={payload.data}
          initialMeta={payload.meta}
        />
      </>
    );
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") {
      notFound();
    }

    throw error;
  }
}
