# WallBrief

하루 1회, 미국 증시 핵심 뉴스를 AI가 요약해 전달하는 브리핑 서비스입니다.

## Tech Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4** + shadcn/ui
- **Drizzle ORM** + PostgreSQL (Neon)
- **OpenAI** — 일일 브리핑 생성
- **Finnhub** — 시세·뉴스
- **Resend** — 이메일 구독
- **Vercel** — 배포 & Cron (`0 22 * * *` UTC ≈ KST 07:00)

## Contributing

GitHub Flow with **[Conventional Commits 1.0.0](https://www.conventionalcommits.org/)**:

- [docs/COMMIT_CONVENTION.md](docs/COMMIT_CONVENTION.md) — commit messages
- [docs/PR_CONVENTION.md](docs/PR_CONVENTION.md) — pull requests
- [docs/RELEASE_CONVENTION.md](docs/RELEASE_CONVENTION.md) — SemVer releases & [CHANGELOG.md](CHANGELOG.md)
- [.github/pull_request_template.md](.github/pull_request_template.md) — PR template

## Operations

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 시스템 구성
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Vercel·Neon·Dependabot
- [SECURITY.md](SECURITY.md) — 보안 제보
- **Dependabot:** 주 1회 npm 의존성 업데이트 PR

## Getting Started

```bash
cp .env.example .env.local
npm install
npm run dev
```

`DATABASE_URL`이 없거나 브리핑이 없으면 **빈 상태** 화면이 표시됩니다. 실제 데이터를 보려면 아래를 실행하세요:

```bash
npm run db:push      # Neon에 테이블 생성
npm run db:studio    # Drizzle Studio
```

### Cron (로컬 테스트)

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/generate-briefing
```

## Project Structure

```
src/
  app/                 # 페이지 & API
  components/          # UI & 레이아웃
  lib/
    db/                # Drizzle 스키마
    data/              # DB 데이터 접근
    services/          # OpenAI, Finnhub, 파이프라인
```

## Pages

| Route             | Description   |
| ----------------- | ------------- |
| `/`               | 오늘의 브리핑 |
| `/archive`        | 아카이브      |
| `/article/[slug]` | 뉴스 상세     |

## Design

UI 디자인 원본: `wallbrief.pen` (Pencil)
