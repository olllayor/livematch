import { z } from "zod";

const imageUrlSchema = z.string().url().or(z.literal("")).nullable().optional();

const rawTeamSchema = z.object({
  name: z.string().nullable().optional(),
  badge: imageUrlSchema,
});

const rawMatchSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  date: z.coerce.number(),
  popular: z.boolean(),
  poster: imageUrlSchema,
  teams: z.object({
    home: rawTeamSchema,
    away: rawTeamSchema,
  }),
});

const rawSourceSchema = z.object({
  id: z.string(),
  streamNo: z.coerce.number(),
  language: z.string().nullable().optional(),
  hd: z.boolean(),
  embedUrl: z.string().url(),
  source: z.string(),
  viewers: z.coerce.number().nullable().optional(),
});

export const sportsResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
    }),
  ),
});

export const matchesResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(rawMatchSchema),
});

export const detailResponseSchema = z.object({
  success: z.boolean(),
  data: rawMatchSchema.extend({
    sources: z.array(rawSourceSchema),
  }),
});

export const leaguesResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
    }),
  ),
});

const scoreTeamSchema = z.object({
  id: z.coerce.number(),
  name: z.string().nullable().optional(),
  shortName: z.string().nullable().optional(),
  tla: z.string().nullable().optional(),
  crest: imageUrlSchema,
});

const refereeSchema = z.object({
  id: z.coerce.number(),
  name: z.string(),
  type: z.string().optional(),
  nationality: z.string().nullable().optional(),
});

const scoreSummarySchema = z.object({
  winner: z.enum(["HOME_TEAM", "AWAY_TEAM", "DRAW"]).nullable().optional(),
  duration: z.string().nullable().optional(),
  fullTime: z
    .object({
      home: z.coerce.number().nullable(),
      away: z.coerce.number().nullable(),
    })
    .nullable()
    .optional(),
  halfTime: z
    .object({
      home: z.coerce.number().nullable(),
      away: z.coerce.number().nullable(),
    })
    .nullable()
    .optional(),
});

const areaSchema = z.object({
  id: z.coerce.number(),
  name: z.string(),
  code: z.string().nullable().optional(),
  flag: imageUrlSchema,
});

const competitionSchema = z.object({
  id: z.coerce.number(),
  name: z.string(),
  code: z.string(),
  type: z.string().nullable().optional(),
  emblem: imageUrlSchema,
});

const seasonSchema = z.object({
  id: z.coerce.number(),
  startDate: z.string(),
  endDate: z.string(),
  currentMatchday: z.coerce.number().nullable().optional(),
  winner: z.unknown().nullable().optional(),
});

const rawScoreMatchSchema = z.object({
  area: areaSchema,
  competition: competitionSchema,
  season: seasonSchema,
  id: z.coerce.number(),
  utcDate: z.string(),
  status: z.string(),
  matchday: z.coerce.number().nullable().optional(),
  stage: z.string().nullable().optional(),
  group: z.string().nullable().optional(),
  lastUpdated: z.string(),
  homeTeam: scoreTeamSchema,
  awayTeam: scoreTeamSchema,
  score: scoreSummarySchema,
  referees: z.array(refereeSchema).optional().default([]),
});

export const scoresResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    live: z.array(rawScoreMatchSchema),
    finished: z.array(rawScoreMatchSchema),
    last_updated: z.string().nullable().optional(),
  }),
});

export const tableResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    filters: z
      .object({
        season: z.string().optional(),
      })
      .optional()
      .default({}),
    area: areaSchema,
    competition: competitionSchema,
    season: seasonSchema,
    standings: z.array(
      z.object({
        stage: z.string().nullable().optional(),
        type: z.string(),
        group: z.string().nullable().optional(),
        table: z.array(
          z.object({
            position: z.coerce.number(),
            team: scoreTeamSchema,
            playedGames: z.coerce.number(),
            form: z.string().nullable().optional(),
            won: z.coerce.number(),
            draw: z.coerce.number(),
            lost: z.coerce.number(),
            points: z.coerce.number(),
            goalsFor: z.coerce.number(),
            goalsAgainst: z.coerce.number(),
            goalDifference: z.coerce.number(),
          }),
        ),
      }),
    ),
    last_updated: z.string().nullable().optional(),
  }),
});
