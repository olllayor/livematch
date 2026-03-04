# Contributing

## Before you start

- Check existing issues before opening a new one.
- Keep changes aligned with the project scope: football-first, public, no restreaming, no user-account surface area.
- Prefer small pull requests over broad refactors.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev -- --hostname 127.0.0.1 --port 3000
```

## Development standards

- Use TypeScript throughout.
- Keep browser code isolated from direct SportSRC access.
- Add or update tests when behavior changes.
- Preserve graceful handling for upstream `404`, `503`, and schema drift.
- Do not introduce video proxying, transcoding, or media restreaming.

## Pull requests

Before submitting, run:

```bash
npm run lint
npm run test
npm run build
```

PRs should include:

- a clear summary of the change
- screenshots for UI changes when relevant
- notes about any SportSRC contract assumptions or fixture samples touched

## Commit style

Any readable commit style is acceptable, but concise imperative messages are preferred.

## Questions

If the right direction is unclear, open a discussion or issue before implementing a large change.
