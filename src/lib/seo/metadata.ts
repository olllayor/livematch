import type { Metadata } from "next";

import { absoluteUrl, siteConfig } from "@/lib/config/site";
import type { LeagueSummary, MatchDetail } from "@/lib/football/types";

export function createDefaultMetadata(): Metadata {
  return {
    metadataBase: new URL(siteConfig.baseUrl),
    title: {
      default: `${siteConfig.name} | Football streams, scores, and league tables`,
      template: `%s | ${siteConfig.shortName}`,
    },
    description: siteConfig.description,
    keywords: [...siteConfig.keywords],
    openGraph: {
      title: `${siteConfig.name} | Football streams, scores, and league tables`,
      description: siteConfig.description,
      url: absoluteUrl("/football"),
      siteName: siteConfig.name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} | Football streams, scores, and league tables`,
      description: siteConfig.description,
    },
  };
}

export function createHomeMetadata(): Metadata {
  return {
    title: "Football streams, scores, and league tables",
    description: siteConfig.description,
    alternates: {
      canonical: absoluteUrl("/football"),
    },
  };
}

export function createLiveMetadata(): Metadata {
  return {
    title: "Live football score desk",
    description:
      "Track live football score feeds and jump into match pages as SportSRC publishes stream-ready fixtures.",
    alternates: {
      canonical: absoluteUrl("/football/live"),
    },
  };
}

export function createLeagueMetadata(league: LeagueSummary): Metadata {
  return {
    title: `${league.name} table, live scores, and fixtures`,
    description: `League table, live score feed, and finished fixtures for ${league.name}.`,
    alternates: {
      canonical: absoluteUrl(`/football/league/${league.code}`),
    },
  };
}

export function createMatchMetadata(match: MatchDetail): Metadata {
  return {
    title: `${match.teams.home.name} vs ${match.teams.away.name} stream, score, and match info`,
    description: `Watch ${match.title}, review the score context, and compare available SportSRC embed sources.`,
    alternates: {
      canonical: absoluteUrl(`/football/match/${match.matchId}`),
    },
    openGraph: {
      title: `${match.teams.home.name} vs ${match.teams.away.name} stream, score, and match info`,
      description: `Live football watch page for ${match.title}.`,
      url: absoluteUrl(`/football/match/${match.matchId}`),
      images: match.posterUrl ? [match.posterUrl] : undefined,
    },
  };
}
