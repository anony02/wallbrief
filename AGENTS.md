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

## Pull requests (required)

**Always follow [docs/PR_CONVENTION.md](docs/PR_CONVENTION.md)** — GitHub Flow + Conventional Commits PR titles.

- Base branch: `develop` (프로덕션 릴리스만 `master`)
- Fill [.github/pull_request_template.md](.github/pull_request_template.md) completely (use `N/A` where needed)
- PR title: Conventional Commits format with **Korean** description (`docs: PR 템플릿 추가`)
- PR body: **Korean** — fill `.github/pull_request_template.md` completely
- Add **`type:*`** (+ **`area:*`** when relevant) labels on every PR
- Only open a PR when the user explicitly requests it

## Releases (required)

**Always follow [docs/RELEASE_CONVENTION.md](docs/RELEASE_CONVENTION.md)** — SemVer 2.0.0 + Keep a Changelog + GitHub Releases.

- Version source of truth: `package.json`; tag `vX.Y.Z` (annotated)
- Changelog: [CHANGELOG.md](CHANGELOG.md) — update `[Unreleased]` on user-facing merges; cut version at release
- Release body: [.github/RELEASE_TEMPLATE.md](.github/RELEASE_TEMPLATE.md) (한글 highlights + CHANGELOG detail)
- Auto-notes: [.github/release.yml](.github/release.yml)
- Release commit: `chore(release): vX.Y.Z`
- Only tag or publish a GitHub Release when the user explicitly requests it

## Project

Daily US stock market briefing — Next.js 16, Drizzle, Neon, Vercel Cron.

- Ops docs: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- `npm run dev` — local dev (empty state without `DATABASE_URL` or before first briefing)
- `npm run db:push` — apply schema
- Design source: `wallbrief.pen`

## Branches

- `master` — production
- `develop` — integration (PR base)
- `design/*`, `feature/*`, `fix/*` — topic branches

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
