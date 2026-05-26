# WallBrief — Agent instructions

Instructions for **Cursor**, **Claude Code**, **Codex**, **GitHub Copilot**, and other coding agents working in this repository.

## Git commits (required)

**Always follow [docs/COMMIT_CONVENTION.md](docs/COMMIT_CONVENTION.md)** — [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).

```
<type>(<scope>): <description>
```

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- Scopes: `web`, `ui`, `api`, `db`, `cron`, `lib`, `deps`, `config`
- Subject: English, imperative, lowercase, ≤72 chars, no trailing period
- Only commit when the user explicitly requests it
- Never commit secrets (`.env.local`, API keys)

## Project

Daily US stock market briefing — Next.js 16, Drizzle, Neon, Vercel Cron.

- `npm run dev` — local dev (mock data without `DATABASE_URL`)
- `npm run db:push` — apply schema
- Design source: `wallbrief.pen`

## Branches

- `master` — production
- `design/*`, `feature/*`, `fix/*` — topic branches

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
