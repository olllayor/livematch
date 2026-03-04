import type { MetadataRoute } from "next";

import {
  getFootballFixturesPayload,
  getFootballLeaguesPayload,
} from "@/lib/football/service";
import { absoluteUrl } from "@/lib/config/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [fixtures, leagues] = await Promise.all([
    getFootballFixturesPayload().catch(() => null),
    getFootballLeaguesPayload().catch(() => null),
  ]);

  const routes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
    },
    {
      url: absoluteUrl("/football"),
      lastModified: new Date(),
    },
    {
      url: absoluteUrl("/football/live"),
      lastModified: new Date(),
    },
  ];

  leagues?.data.forEach((league) => {
    routes.push({
      url: absoluteUrl(`/football/league/${league.code}`),
      lastModified: new Date(),
    });
  });

  fixtures?.data.forEach((fixture) => {
    routes.push({
      url: absoluteUrl(`/football/match/${fixture.matchId}`),
      lastModified: new Date(fixture.kickoffAt),
    });
  });

  return routes;
}
