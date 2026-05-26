# Changelog

All notable changes to WallBrief are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
