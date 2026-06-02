# Changelog

All notable changes to WallBrief are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- briefing send pipeline: `/api/cron/send-briefing` cron delivers the daily briefing to active subscribers via Resend, honoring `preferences.frequency` (daily/weekdays/weekly, KST) and `preferences.categories` (#54)
- `daily-briefing.tsx` React Email template with manage and one-click unsubscribe links (#54)
- `subscriber_briefing_sends` table for per-subscriber delivery idempotency, retry, and audit (#54)

### Changed

- unsubscribe now uses the per-subscriber `manage_token` instead of a plaintext email, preventing anyone from unsubscribing others; adds RFC 8058 one-click support (#54)

## [1.1.0] - 2026-05-27

Production update after `develop` → `master` (#14). Real-data-only briefing, expanded cron pipeline, archive UX, and mobile ticker fixes.

### Added

- archive filter, search, and dynamic pagination (#12)
- 24-hour news window with up to 10 briefing articles per run (#11)
- empty briefing state when no published briefing exists (#10)
- `release:check` npm script and footer SemVer display

### Changed

- briefing slugs use `{briefingDate}-{index}` for stable article URLs (#11)
- Finnhub market quotes use ETF symbols (`SPY`, `QQQ`, `DIA`) with defensive parsing (#11)
- article detail route is force-dynamic for consistent DB reads (#10)

### Removed

- mock data fallback and seed script — production requires Neon + cron (#10)

### Fixed

- intermittent article 404 from mock/DB race; direct DB lookup with slug normalization (#10)
- mobile MarketTicker layout (grid on narrow screens) (#13)

### Breaking

- `npm run db:seed` removed; briefings are created only via cron (#10)
- pages no longer show mock content when the database is empty or unavailable (#10)

## [1.0.0] - 2025-05-27

First production release — deployed on Vercel with daily briefing cron, Neon PostgreSQL, and email subscribe flow.

### Added

- daily US market briefing home page with hero, news list, sector grid, and subscribe CTA
- article detail pages and date-based archive
- Vercel Cron pipeline (`/api/cron/generate-briefing`) — Finnhub news/market data + OpenAI summarization
- email subscribe API with Resend integration and Neon persistence
- mock data fallback when `DATABASE_URL` is unset or schema is missing
- Conventional Commits, PR conventions, and agent instructions for AI tooling (#1)
- Dependabot weekly npm updates and free-tier deployment documentation (#3)

### Changed

- align typography and mobile navigation with Pencil design spec (#2)
