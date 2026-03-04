import type { Metadata } from "next";

import { HomeDashboard } from "@/components/matches/home-dashboard";
import { getFootballHomePayload } from "@/lib/football/service";
import { createHomeMetadata } from "@/lib/seo/metadata";

export function generateMetadata(): Metadata {
  return createHomeMetadata();
}

export default async function FootballHomePage() {
  const payload = await getFootballHomePayload();

  return (
    <HomeDashboard initialData={payload.data} initialMeta={payload.meta} />
  );
}
