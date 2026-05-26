# 배포 가이드 (무료 티어)

WallBrief를 **추가 유료 SaaS 없이** 배포·운영하는 절차입니다.

## 사용 스택 (0원 구간)

| 서비스 | 플랜 | 용도 |
|--------|------|------|
| [Vercel](https://vercel.com) | Hobby | 호스팅·Cron |
| [Neon](https://neon.tech) | Free | PostgreSQL |
| [Resend](https://resend.com) | Free | 구독 메일 (한도 내) |
| [GitHub](https://github.com) | Free | 코드·Actions·Dependabot |

**과금 API (필수):** OpenAI, Finnhub — 사용량에 따라 과금됩니다.

---

## 1. Vercel 프로젝트 연결

1. Vercel → **Add New Project** → GitHub `wallbrief` import
2. Framework: **Next.js** (자동 감지)
3. **Environment Variables** — [`.env.example`](../.env.example)와 동일 키를 Production에 입력:

| 변수 | 필수 | 비고 |
|------|------|------|
| `DATABASE_URL` | 프로덕션 DB 사용 시 | Neon connection string |
| `OPENAI_API_KEY` | Cron 브리핑 생성 시 | |
| `FINNHUB_API_KEY` | 시세·뉴스 | |
| `RESEND_API_KEY` | 구독 메일 | |
| `RESEND_FROM_EMAIL` | 발신 도메인 인증 후 | |
| `CRON_SECRET` | Cron 보호 | `openssl rand -hex 32` 등 |
| `NEXT_PUBLIC_SITE_URL` | ✅ | `https://your-domain.vercel.app` |

4. Deploy — 빌드는 `npm run build`와 동일

### Cron

[`vercel.json`](../vercel.json): `0 22 * * *` UTC (KST 07:00)

- Vercel 대시보드에서 Cron이 Hobby에서 동작하는지 확인
- `CRON_SECRET`은 Vercel env + Cron 요청 `Authorization: Bearer` 헤더와 일치해야 함

---

## 2. Neon 데이터베이스

1. Neon 프로젝트 생성 → connection string 복사 → Vercel `DATABASE_URL`
2. 로컬 또는 CI 밖에서 스키마 적용:

```bash
# .env.local에 DATABASE_URL 설정 후
npm run db:push
npm run db:seed   # 선택
```

---

## 3. GitHub CI (무료)

PR·`master` push 시 [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) 실행:

- `npm ci` → `npm run lint` → `npm run build`
- **시크릿 없음** — API 키 없이 빌드 가능

### Branch protection (merge 전 권장)

**Settings → Branches → Add rule** (`master`):

| 항목 | 설정 |
|------|------|
| Require a pull request before merging | ✅ |
| Require status checks to pass | ✅ → **`CI / build`** 선택 |
| Require branches to be up to date | ✅ (권장) |
| Do not allow bypassing | 본인만이면 선택 |

> 이 PR이 merge된 뒤에야 `CI / build` 체크가 목록에 보입니다.

---

## 4. Dependabot (무료)

[`.github/dependabot.yml`](../.github/dependabot.yml) — 주 1회 npm·Actions 업데이트 PR.

- 라벨 `type:chore` 자동 부여
- merge 전 CI 통과 확인

---

## 5. 로컬 vs Preview vs Production

| 환경 | `DATABASE_URL` | 데이터 |
|------|----------------|--------|
| 로컬 (없음) | 비움 | 목업 |
| 로컬 (있음, push 전) | 설정 | DB 또는 500 — `db:push` 필요 |
| Vercel Preview | 선택 | Preview용 Neon 브랜치 권장 |
| Production | 필수 | Neon production |

---

## 6. 배포 후 확인

- [ ] `/` · `/archive` · `/article/[slug]` 응답
- [ ] 구독 API (Resend 키·도메인)
- [ ] Cron 수동 호출 (로컬 README curl 참고)
- [ ] Vercel Function 로그에 시크릿 미출력

---

## 7. 비용이 생기는 경우

- GitHub Actions **private** repo 월 2,000분 초과
- Vercel Hobby 대역·빌드·팀 기능 한도
- Neon·Resend free tier 초과
- OpenAI·Finnhub API 사용량

자세한 무료 한도는 각 서비스 요금 페이지를 확인하세요.
