## 요약

- **Dependabot** — npm 주 1회 업데이트 PR (`type:chore` 라벨)
- **무료 운영 문서** — `docs/DEPLOYMENT.md`, `docs/ARCHITECTURE.md`, `SECURITY.md`
- GitHub Actions **CI는 포함하지 않음** (Actions 분·설정 없이 운영)
- `theme-toggle` hydration 패턴을 `useSyncExternalStore`로 수정 (lint 통과)

## 변경 유형

- [ ] `feat` — 새 기능
- [ ] `fix` — 버그 수정
- [ ] `docs` — 문서만
- [ ] `style` — 포맷·스타일 (로직 변경 없음)
- [ ] `refactor` — 리팩터링
- [ ] `perf` — 성능 개선
- [ ] `test` — 테스트만
- [x] `build` / `ci` / `chore` — 빌드·CI·기타 유지보수

## 라벨

- [x] `type:chore`
- [ ] `area:ui` / `area:api` / `area:db` / `area:cron` / `area:lib` (해당 시)

## 관련 이슈

해당 없음

## 스크린샷 / 녹화

해당 없음

## 체크리스트

- [x] PR 제목이 Conventional Commits 형식
- [x] PR 본문 한글 작성
- [x] `npm run lint` · `npm run build` 로컬 통과
- [x] `.env.local`·시크릿 미커밋
- [x] DB 스키마 변경 없음

## 리뷰어 참고

- merge 전 로컬에서 `npm run lint` · `npm run build` 확인 권장
- Vercel·Neon env는 [docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md) 참고
- (선택) GitHub **branch protection** — PR만 merge 허용
