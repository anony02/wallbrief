# 아키텍처 개요

## 시스템 구성

```mermaid
flowchart LR
  subgraph client [Client]
    Browser[Browser]
  end
  subgraph vercel [Vercel]
    Next[Next.js App Router]
    Cron[Cron /api/cron/generate-briefing]
  end
  subgraph data [Data]
    Neon[(Neon PostgreSQL)]
    Mock[Mock data fallback]
  end
  subgraph external [External APIs]
    Finnhub[Finnhub]
    OpenAI[OpenAI]
    Resend[Resend]
  end
  Browser --> Next
  Cron --> OpenAI
  Cron --> Finnhub
  Cron --> Neon
  Next --> Neon
  Next --> Mock
  Next --> Resend
```

## 앱 레이어

| 경로                | 역할                               |
| ------------------- | ---------------------------------- |
| `src/app/`          | 페이지·Route Handlers              |
| `src/components/`   | UI·레이아웃                        |
| `src/lib/db/`       | Drizzle 스키마                     |
| `src/lib/data/`     | DB 쿼리 + **목업 폴백**            |
| `src/lib/services/` | OpenAI, Finnhub, 브리핑 파이프라인 |

## 데이터 읽기

1. `DATABASE_URL` 없음 → **목업** (`db-query.ts`)
2. URL 있으나 테이블 없음 → 목업 또는 오류 처리 (환경에 따라)
3. 정상 DB → Neon에서 브리핑·아티클 조회

로컬 UI 개발은 DB 없이 가능합니다.

## 일일 브리핑 생성 (Cron)

1. Vercel Cron이 `POST /api/cron/generate-briefing` 호출
2. `Authorization: Bearer ${CRON_SECRET}` 검증
3. Finnhub 뉴스·시세 수집 → OpenAI 요약 → Drizzle로 저장

## 구독 (Double opt-in)

- `POST /api/subscribe` — 이메일 검증 후 `pending` 상태로 저장, 확인 토큰 생성, Resend로 확인 메일 발송
- `GET /api/subscribe/confirm?token=...` — 토큰 검증 후 `active` 처리, `/subscribe/confirmed` 로 리다이렉트
- `GET /subscribe/confirmed?status=success|already|invalid|unavailable` — 확인 결과 안내 페이지
- `GET /api/unsubscribe?email=...` — `unsubscribed` 처리 (상태 무관)

## 디자인

- UI 스펙: 루트 `wallbrief.pen` (Pencil)

## 운영

- 배포·Dependabot: [DEPLOYMENT.md](./DEPLOYMENT.md)
