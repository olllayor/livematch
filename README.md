# LiveMatch

LiveMatch is a football-first streaming hub built with Next.js. It aggregates SportSRC fixture data, league tables, live and finished scores, and match detail pages behind a server-side normalization layer so the frontend does not depend directly on upstream response quirks.

## What it does

- Public football home page with featured, popular, and upcoming fixtures
- `/football/live` live match center
- `/football/match/[matchId]` watch pages that render vendor-provided embed URLs
- `/football/league/[code]` league table plus live and finished scores
- Internal JSON API under `/api/football/*`
- SEO metadata, sitemap, robots rules, and JSON-LD for match pages
- Graceful fallback when SportSRC live score feeds are empty but fixture feeds still indicate active matches

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS 4
- React Query
- Zod
- Sentry
- Vitest
- Playwright

## How it works

The browser never calls SportSRC directly. A backend-for-frontend layer fetches SportSRC data, validates it with Zod, normalizes it into stable application types, reconciles score-feed IDs with fixture-feed IDs, and exposes the result through internal API routes and server-rendered pages.

When SportSRC league score feeds do not report live matches, LiveMatch falls back to current fixture feeds so the live UI does not go blank unnecessarily.

## Local development

### Requirements

- Node.js 20+
- npm 10+

### Install

```bash
npm install
```

### Configure

Create a local environment file from the example:

```bash
cp .env.example .env.local
```

Available variables:

- `NEXT_PUBLIC_SITE_URL`: canonical site URL used for metadata and sitemap generation
- `SENTRY_DSN`: optional server-side Sentry DSN
- `NEXT_PUBLIC_SENTRY_DSN`: optional browser Sentry DSN

### Run

```bash
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

Useful routes:

- `/`
- `/football`
- `/football/live`
- `/football/league/PL`
- `/api/football/home`
- `/api/health/upstream`

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run test
npm run test:coverage
npm run test:e2e
```

## Testing

Current test coverage includes:

- unit tests for normalization, reconciliation, fallback live matching, contracts, and error mapping
- component tests for league score list rendering
- Playwright end-to-end coverage for the home page

Run before opening a pull request:

```bash
npm run lint
npm run test
npm run build
```

## Deployment

The project is configured for Vercel. GitHub integration can build preview deployments for branches and production deployments from `main`.

## Upstream dependency

LiveMatch depends on [SportSRC](https://sportsrc.org/#docs) for public fixture, table, score, and embed metadata. Upstream response shape and freshness can change. The project includes schema validation and degraded-mode handling, but upstream outages or API drift can still affect the app.

## Legal note

This project aggregates public match metadata and renders third-party vendor embeds. Stream availability, legality, and uptime remain the responsibility of the original source provider. Anyone deploying this project is responsible for reviewing local law, rights, and platform policy before running it publicly.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md), [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md), and [SECURITY.md](./SECURITY.md).

## License

MIT. See [LICENSE](./LICENSE).
