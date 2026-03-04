import type { Metadata } from "next";

import { LiveCenter } from "@/components/matches/live-center";
import { getFootballLivePayload } from "@/lib/football/service";
import { createLiveMetadata } from "@/lib/seo/metadata";

export function generateMetadata(): Metadata {
  return createLiveMetadata();
}

export default async function FootballLivePage() {
  const payload = await getFootballLivePayload();

  return <LiveCenter initialData={payload.data} initialMeta={payload.meta} />;
}
