import type { Metadata } from "next";
import { Suspense } from "react";

import { LiveCenter } from "@/components/matches/live-center";
import { getFootballLivePayload } from "@/lib/football/service";
import { createLiveMetadata } from "@/lib/seo/metadata";

export function generateMetadata(): Metadata {
  return createLiveMetadata();
}

export default async function FootballLivePage() {
  const payload = await getFootballLivePayload();

  return (
    <Suspense
      fallback={
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">
          Loading live center…
        </div>
      }
    >
      <LiveCenter initialData={payload.data} initialMeta={payload.meta} />
    </Suspense>
  );
}
