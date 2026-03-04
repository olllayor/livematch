export type AdSlotConfig = {
  id: string;
  label: string;
  copy: string;
};

export type AffiliateCard = {
  id: string;
  label: string;
  title: string;
  description: string;
  href: string;
};

export const adSlots: AdSlotConfig[] = [
  {
    id: "scoreboard-top",
    label: "Scoreboard Sponsor",
    copy: "Reserved inventory for a football analytics or sportswear sponsor.",
  },
  {
    id: "match-sidebar",
    label: "Matchday Partner",
    copy: "Sticky but non-obstructive support slot beside the player and score context.",
  },
  {
    id: "league-footer",
    label: "League Table Partner",
    copy: "Contextual placement below tables and score summaries.",
  },
];

export const affiliateCards: AffiliateCard[] = [
  {
    id: "betting-tools",
    label: "Affiliate",
    title: "Matchday Odds Hub",
    description:
      "Pair live scores with bookmaker comparison widgets or editorial betting guides.",
    href: "#",
  },
  {
    id: "kit-store",
    label: "Merch",
    title: "Club Kit Drops",
    description:
      "Use team-aware placements for jerseys, retro kits, and matchday accessories.",
    href: "#",
  },
];
