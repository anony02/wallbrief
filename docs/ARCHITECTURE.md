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
    SendCron[Cron /api/cron/send-briefing]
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
  SendCron --> Neon
  SendCron --> Resend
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

1. Vercel Cron이 `POST /api/cron/generate-briefing` 호출 (UTC `0 22` = KST 07:00)
2. `Authorization: Bearer ${CRON_SECRET}` 검증
3. Finnhub 뉴스·시세 수집 → OpenAI 요약 → Drizzle로 저장

## 일일 브리핑 발송 (Cron)

1. Vercel Cron이 `GET /api/cron/send-briefing` 호출 (UTC `0 23` = KST 08:00, 생성 1시간 후)
2. `Authorization: Bearer ${CRON_SECRET}` 검증
3. 오늘(KST) 브리핑 조회 → 수신 대상 산출 → 카테고리 필터 → Resend 발송
   - **수신 대상**: `status = 'active'` AND `preferences.frequency` 매칭 (`daily` 매일 / `weekdays` 월~금 / `weekly` 월요일, KST 기준)
   - **콘텐츠 필터**: `preferences.categories`가 비면 전체 기사, 아니면 일치 카테고리만 (일치 없으면 전체로 폴백)
   - **멱등성**: `subscriber_briefing_sends`에 `(subscriber, briefing)` 단위로 기록 — 재실행 시 `sent`는 건너뛰고 `failed`는 재시도
   - **재시도**: 발송 실패 시 런 내 최대 3회

## 구독 (Double opt-in)

- `POST /api/subscribe` — 이메일 검증 후 `pending` 상태로 저장, 확인 토큰 생성, Resend로 확인 메일 발송
- `GET /api/subscribe/confirm?token=...` — 토큰 검증 후 `active` 처리, `/subscribe/confirmed` 로 리다이렉트
- `GET /subscribe/confirmed?status=success|already|invalid|unavailable` — 확인 결과 안내 페이지
- `GET /api/unsubscribe?token=...` — `manage_token`으로 `unsubscribed` 처리 (`/unsubscribe?token=...` 페이지에서 호출)
- `POST /api/unsubscribe?token=...` — RFC 8058 원클릭 해지 (메일 `List-Unsubscribe-Post` 헤더)

## 디자인

- UI 스펙: 루트 `wallbrief.pen` (Pencil)

## 운영

- 배포·Dependabot: [DEPLOYMENT.md](./DEPLOYMENT.md)
