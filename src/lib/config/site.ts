export const siteConfig = {
  name: "LiveMatch Relay",
  shortName: "LiveMatch",
  description:
    "A football-first streaming hub with live scores, match discovery, league tables, and SportSRC-backed watch pages.",
  baseUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000",
  keywords: [
    "football live stream",
    "football scores",
    "league tables",
    "match streams",
    "sportsrc",
  ],
  tagline: "Broadcast-grade football discovery without the enterprise stack.",
} as const;

export const legalDisclaimer =
  "LiveMatch Relay aggregates public match information and renders vendor-provided embeds. Stream availability, legality, and uptime remain the responsibility of the third-party source provider.";

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.baseUrl).toString();
}
