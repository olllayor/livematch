import { absoluteUrl } from "@/lib/config/site";
import type { MatchDetail } from "@/lib/football/types";

export function buildSportsEventJsonLd(match: MatchDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: match.title,
    description: `Football match page for ${match.title}`,
    startDate: match.kickoffAt,
    eventStatus:
      match.status === "FINISHED"
        ? "https://schema.org/EventCompleted"
        : "https://schema.org/EventScheduled",
    url: absoluteUrl(`/football/match/${match.matchId}`),
    sport: "Football",
    homeTeam: {
      "@type": "SportsTeam",
      name: match.teams.home.name,
    },
    awayTeam: {
      "@type": "SportsTeam",
      name: match.teams.away.name,
    },
    image: match.posterUrl ?? undefined,
  };
}
