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
            className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.28em] transition ${
              active
                ? "border-[var(--signal)] bg-[var(--signal)] text-[var(--ink)]"
                : "border-white/10 bg-black/10 text-[var(--paper)] hover:border-[var(--signal)]"
            }`}
          >
            {source.provider} #{source.streamNo}
          </button>
        );
      })}
    </div>
  );
}
