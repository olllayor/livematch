import "server-only";

import * as Sentry from "@sentry/nextjs";

import { AppError, fromUpstreamStatus } from "@/lib/http/errors";
import type {
  RawFootballDetail,
  RawFootballMatch,
  RawFootballScores,
  RawFootballTable,
  RawLeague,
} from "@/lib/sportsrc/raw-types";
import {
  detailResponseSchema,
  leaguesResponseSchema,
  matchesResponseSchema,
  scoresResponseSchema,
  sportsResponseSchema,
  tableResponseSchema,
} from "@/lib/sportsrc/schemas";

const SPORTSRC_BASE_URL = "https://api.sportsrc.org/";

type RequestOptions = {
  revalidate: number;
};

async function sportsrcRequest<T>(
  query: Record<string, string>,
  schema: { safeParse: (value: unknown) => { success: true; data: T } | { success: false; error: { flatten: () => unknown } } },
  options: RequestOptions,
) {
  const url = new URL(SPORTSRC_BASE_URL);

  Object.entries(query).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: options.revalidate,
      },
    });
  } catch (error) {
    throw new AppError(
      "UPSTREAM_UNAVAILABLE",
      error instanceof Error
        ? error.message
        : "SportSRC request failed before a response was received.",
      503,
    );
  }

  const text = await response.text();
  let json: unknown = null;

  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new AppError(
      "UPSTREAM_INVALID",
      "SportSRC returned malformed JSON.",
      502,
      { url: url.toString() },
    );
  }

  if (!response.ok) {
    const message =
      typeof json === "object" &&
      json !== null &&
      "error" in json &&
      typeof json.error === "string"
        ? json.error
        : `SportSRC request failed with status ${response.status}.`;

    throw fromUpstreamStatus(response.status, message);
  }

  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    Sentry.addBreadcrumb({
      category: "sportsrc",
      level: "error",
      message: "SportSRC response shape changed unexpectedly.",
      data: {
        url: url.toString(),
      },
    });

    throw new AppError(
      "UPSTREAM_INVALID",
      "SportSRC response shape changed unexpectedly.",
      502,
      parsed.error.flatten(),
    );
  }

  return parsed.data;
}

export async function getSports() {
  const response = await sportsrcRequest(
    { data: "sports" },
    sportsResponseSchema,
    { revalidate: 60 * 60 * 6 },
  );

  return response.data;
}

export async function getFootballMatches(): Promise<RawFootballMatch[]> {
  const response = await sportsrcRequest(
    { data: "matches", category: "football" },
    matchesResponseSchema,
    { revalidate: 60 },
  );

  return response.data;
}

export async function getFootballMatchDetail(
  matchId: string,
): Promise<RawFootballDetail> {
  const response = await sportsrcRequest(
    { data: "detail", category: "football", id: matchId },
    detailResponseSchema,
    { revalidate: 60 },
  );

  return response.data;
}

export async function getFootballLeagues(): Promise<RawLeague[]> {
  const response = await sportsrcRequest(
    { data: "results", category: "leagues" },
    leaguesResponseSchema,
    { revalidate: 60 * 60 * 6 },
  );

  return response.data;
}

export async function getFootballLeagueTable(
  leagueCode: string,
): Promise<RawFootballTable> {
  const response = await sportsrcRequest(
    { data: "results", category: "tables", league: leagueCode },
    tableResponseSchema,
    { revalidate: 300 },
  );

  return response.data;
}

export async function getFootballLeagueScores(
  leagueCode: string,
): Promise<RawFootballScores> {
  const response = await sportsrcRequest(
    { data: "results", category: "scores", league: leagueCode },
    scoresResponseSchema,
    { revalidate: 60 },
  );

  return response.data;
}
