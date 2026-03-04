import { adSlots } from "@/lib/config/monetization";

export function AdSlot({ slotId }: { slotId: string }) {
  const slot = adSlots.find((item) => item.id === slotId);

  if (!slot) {
    return null;
  }

  return (
    <aside className="rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] p-5 text-sm">
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--muted)]">
          Partner slot
        </span>
        <span className="rounded-full border border-[var(--border)] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-[var(--muted-ink)]">
          Reserved
        </span>
      </div>
      <p className="text-sm font-semibold text-[var(--paper)]">{slot.label}</p>
      <p className="mt-2 leading-6 text-[var(--muted)]">{slot.copy}</p>
    </aside>
  );
}
