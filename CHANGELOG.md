# Changelog

All notable changes to WallBrief are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.1] - 2026-06-09

### Fixed

- update contact email to `calzip.contact@gmail.com` in footer, privacy policy, and terms pages (#72)

## [1.3.0] - 2026-06-09

Third production release since `1.2.0` — AI-driven daily market signals (Fear & Greed sentiment, Bull vs Bear debate) and an earnings/FOMC calendar on the home page and in the email.

### Added

- AI 시장 감정 인덱스: `/api/cron/generate-sentiment` cron scores the day's headlines on the 0–100 Fear & Greed scale (0 극도의 공포, 50 중립, 100 극도의 탐욕) via OpenAI, surfaced on the home page as a gauge plus a 30-day trend that accumulates over time (#69)
- 어닝/FOMC 캘린더: this week's watchlist earnings (with consensus EPS/revenue estimates) and FOMC decision dates surfaced as a home-page widget and a daily email section, served from Finnhub's free-tier `/calendar/earnings` plus an embedded FOMC schedule (`/api/calendar`) (#70)
- Bull vs Bear daily debate: `/api/cron/generate-debate` cron generates opposing bull and bear takes on the day's market via OpenAI, with reader voting (`/api/debate/vote`) and a per-date archive page (#63)

### Fixed

- surface confirmation email send failures instead of silently swallowing them during subscription (#62)

## [1.2.0] - 2026-06-02

Second production release since `1.1.0` — full subscriber lifecycle (double opt-in, preferences, email delivery), admin monitoring, and SEO/accessibility hardening.

### Added

- briefing send pipeline: `/api/cron/send-briefing` cron delivers the daily briefing to active subscribers via Resend, honoring `preferences.frequency` (daily/weekdays/weekly, KST) and `preferences.categories` (#54)
- `daily-briefing.tsx` React Email template and `subscriber_briefing_sends` delivery log for idempotency, retry, and audit (#54)
- double opt-in subscription flow with email confirmation (#51)
- subscriber preferences for categories and delivery frequency (#53)
- admin dashboard for subscriber, email, and cron monitoring (#55)
- archive briefing detail page by date (#58)
- live market snapshot polling every 5 minutes during US market hours (#52)
- dynamic OG images and React Email templates (#49)
- sitemap, robots.txt, and RSS feed (#46)
- rate limiting, sector data, subscription management, and richer metadata (#45)

### Changed

- unsubscribe now uses the per-subscriber `manage_token` instead of a plaintext email, preventing anyone from unsubscribing others; adds RFC 8058 one-click support (#54)
- article pages switch to ISR for fresher reads (#46)
- accessibility: aria-label, aria-current, and role improvements (#47)

### Fixed

- retry OpenAI briefing generation when the article count is invalid (#57)
- P0 fixes: error page, footer, subscribe form, and image cleanup (#44)

### Security

- add CSP and X-Frame-Options security headers (#48)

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
