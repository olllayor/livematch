import type { z } from "zod";

import {
  detailResponseSchema,
  leaguesResponseSchema,
  matchesResponseSchema,
  scoresResponseSchema,
  sportsResponseSchema,
  tableResponseSchema,
} from "@/lib/sportsrc/schemas";

export type RawSportsResponse = z.infer<typeof sportsResponseSchema>;
export type RawFootballMatchesResponse = z.infer<typeof matchesResponseSchema>;
export type RawFootballMatch = RawFootballMatchesResponse["data"][number];
export type RawFootballDetailResponse = z.infer<typeof detailResponseSchema>;
export type RawFootballDetail = RawFootballDetailResponse["data"];
export type RawLeaguesResponse = z.infer<typeof leaguesResponseSchema>;
export type RawLeague = RawLeaguesResponse["data"][number];
export type RawScoresResponse = z.infer<typeof scoresResponseSchema>;
export type RawFootballScores = RawScoresResponse["data"];
export type RawFootballScoreMatch = RawFootballScores["live"][number];
export type RawTableResponse = z.infer<typeof tableResponseSchema>;
export type RawFootballTable = RawTableResponse["data"];
