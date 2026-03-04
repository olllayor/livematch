import { affiliateCards } from "@/lib/config/monetization";

export function AffiliateCTA({ cardId }: { cardId: string }) {
  const card = affiliateCards.find((item) => item.id === cardId);

  if (!card) {
    return null;
  }

  return (
    <a
      href={card.href}
      className="group block rounded-[2rem] border border-[var(--line)] bg-[linear-gradient(135deg,rgba(195,255,76,0.14),rgba(245,91,75,0.1))] p-5 transition hover:-translate-y-1 hover:border-[var(--signal)]"
    >
      <span className="text-[11px] uppercase tracking-[0.34em] text-[var(--signal)]">
        {card.label}
      </span>
      <h3 className="mt-3 font-display text-2xl text-[var(--paper)]">
        {card.title}
      </h3>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
        {card.description}
      </p>
      <span className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-[var(--paper)]">
        Open partner slot
        <span className="transition group-hover:translate-x-1">→</span>
      </span>
    </a>
  );
}
