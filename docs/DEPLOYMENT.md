# 배포 가이드 (무료 티어)

WallBrief를 **추가 유료 SaaS 없이** 배포·운영하는 절차입니다.

## 사용 스택 (0원 구간)

| 서비스                       | 플랜  | 용도                |
| ---------------------------- | ----- | ------------------- |
| [Vercel](https://vercel.com) | Hobby | 호스팅·Cron         |
| [Neon](https://neon.tech)    | Free  | PostgreSQL          |
| [Resend](https://resend.com) | Free  | 구독 메일 (한도 내) |
| [GitHub](https://github.com) | Free  | 코드·Dependabot     |

**과금 API (필수):** OpenAI, Finnhub — 사용량에 따라 과금됩니다.

---

## 1. Vercel 프로젝트 연결

1. Vercel → **Add New Project** → GitHub `wallbrief` import
2. Framework: **Next.js** (자동 감지)
3. **Environment Variables** — [`.env.example`](../.env.example)와 동일 키를 Production에 입력:

| 변수                   | 필수                | 비고                             |
| ---------------------- | ------------------- | -------------------------------- |
| `DATABASE_URL`         | 프로덕션 DB 사용 시 | Neon connection string           |
| `OPENAI_API_KEY`       | Cron 브리핑 생성 시 |                                  |
| `FINNHUB_API_KEY`      | 시세·뉴스           |                                  |
| `RESEND_API_KEY`       | 구독 메일           |                                  |
| `RESEND_FROM_EMAIL`    | 발신 도메인 인증 후 |                                  |
| `CRON_SECRET`          | Cron 보호           | `openssl rand -hex 32` 등        |
| `NEXT_PUBLIC_SITE_URL` | ✅                  | `https://your-domain.vercel.app` |

4. Deploy — 빌드는 `npm run build`와 동일

### Cron

[`vercel.json`](../vercel.json):

- `/api/cron/generate-briefing` — `0 22 * * *` UTC (KST 07:00) 브리핑 생성
- `/api/cron/send-briefing` — `0 23 * * *` UTC (KST 08:00) 브리핑 발송 (생성 1시간 후)

- Vercel 대시보드에서 Cron이 Hobby에서 동작하는지 확인
- `CRON_SECRET`은 Vercel env + Cron 요청 `Authorization: Bearer` 헤더와 일치해야 함
- 발송 Cron은 `RESEND_API_KEY`·`RESEND_FROM_EMAIL`·`NEXT_PUBLIC_SITE_URL`이 필요하며, 미설정 시 skip 처리

---

## 2. Neon 데이터베이스

1. Neon 프로젝트 생성 → connection string 복사 → Vercel `DATABASE_URL`
2. 로컬에서 스키마 적용:

```bash
# .env.local에 DATABASE_URL 설정 후
npm run db:push
```

---

## 3. Dependabot (무료)

[`.github/dependabot.yml`](../.github/dependabot.yml) — 주 1회 npm 업데이트 PR.

- 라벨 `type:chore` 자동 부여
- merge 전 로컬에서 `npm run lint` · `npm run build` 확인 권장

### Branch protection (선택)

**Settings → Branches → Add rule** (`master`):

- **Require a pull request before merging** — 직접 push 방지 (무료)

---

## 4. 로컬 vs Preview vs Production

| 환경                 | `DATABASE_URL` | 데이터                       |
| -------------------- | -------------- | ---------------------------- |
| 로컬 (없음)          | 비움           | 빈 상태 UI                   |
| 로컬 (있음, push 전) | 설정           | DB 또는 500 — `db:push` 필요 |
| Vercel Preview       | 선택           | Preview용 Neon 브랜치 권장   |
| Production           | 필수           | Neon production              |

---

## 5. 배포 후 확인

- [ ] `/` · `/archive` · `/article/[slug]` 응답
- [ ] 구독 API (Resend 키·도메인)
- [ ] Cron 수동 호출 (로컬 README curl 참고)
- [ ] Vercel Function 로그에 시크릿 미출력

---

## 6. 비용이 생기는 경우

- Vercel Hobby 대역·빌드·팀 기능 한도
- Neon·Resend free tier 초과
- OpenAI·Finnhub API 사용량

자세한 무료 한도는 각 서비스 요금 페이지를 확인하세요.
