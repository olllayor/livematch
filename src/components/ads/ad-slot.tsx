import { adSlots } from "@/lib/config/monetization";

export function AdSlot({ slotId }: { slotId: string }) {
  const slot = adSlots.find((item) => item.id === slotId);

  if (!slot) {
    return null;
  }

  return (
    <aside className="rounded-[2rem] border border-white/10 bg-[rgba(249,242,228,0.06)] p-5 text-sm shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
          {slot.label}
        </span>
        <span className="rounded-full border border-[var(--line)] px-3 py-1 text-[10px] uppercase tracking-[0.32em] text-[var(--signal)]">
          Reserved
        </span>
      </div>
      <p className="font-medium leading-6 text-[var(--paper)]">{slot.copy}</p>
    </aside>
  );
}
