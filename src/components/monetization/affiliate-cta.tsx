import { affiliateCards } from "@/lib/config/monetization";

export function AffiliateCTA({ cardId }: { cardId: string }) {
  const card = affiliateCards.find((item) => item.id === cardId);

  if (!card) {
    return null;
  }

  return (
    <a
      href={card.href}
      className="group block rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] p-5"
    >
      <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
        Partner
      </span>
      <h3 className="mt-3 text-lg font-semibold text-[var(--paper)]">
        {card.title}
      </h3>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
        {card.description}
      </p>
      <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--signal)]">
        {card.label}
        <span className="transition group-hover:translate-x-1">↗</span>
      </span>
    </a>
  );
}
