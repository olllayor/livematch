"use client";

import { useEffect, useState } from "react";

import type { MatchDetail, StreamSource } from "@/lib/football/types";
import { SourceSelector } from "@/components/player/source-selector";

export function StreamPlayer({ match }: { match: MatchDetail }) {
  const [selectedSource, setSelectedSource] = useState<StreamSource | null>(
    match.selectedSource,
  );

  useEffect(() => {
    if (!match.sources.length) {
      setSelectedSource(null);
      return;
    }

    setSelectedSource((current) => {
      if (
        current &&
        match.sources.some(
          (source) =>
            source.streamNo === current.streamNo && source.id === current.id,
        )
      ) {
        return current;
      }

      return match.sources[0] ?? null;
    });
  }, [match.sources]);

  return (
    <section className="space-y-4">
      <SourceSelector
        sources={match.sources}
        selectedSource={selectedSource}
        onSelect={setSelectedSource}
      />

      {selectedSource ? (
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--soft-shadow)]">
          <iframe
            title={`${match.title} stream`}
            src={selectedSource.embedUrl}
            className="aspect-video w-full"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-8 text-sm text-[var(--muted)]">
          No stream sources are published for this match right now. Keep this page
          open and retry once SportSRC refreshes its detail feed.
        </div>
      )}
    </section>
  );
}
