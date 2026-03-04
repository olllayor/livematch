"use client";

import type { StreamSource } from "@/lib/football/types";

export function SourceSelector({
  sources,
  selectedSource,
  onSelect,
}: {
  sources: StreamSource[];
  selectedSource: StreamSource | null;
  onSelect: (source: StreamSource) => void;
}) {
  if (sources.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {sources.map((source) => {
        const active = selectedSource?.streamNo === source.streamNo;
        return (
          <button
            key={`${source.id}-${source.streamNo}`}
            type="button"
            onClick={() => onSelect(source)}
            className={`min-h-11 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
              active
                ? "border-[var(--accent-border)] bg-[var(--accent-bg)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-ink)] hover:border-[var(--accent-border)] hover:text-[var(--accent-fg)]"
            }`}
          >
            {source.provider} #{source.streamNo}
          </button>
        );
      })}
    </div>
  );
}
