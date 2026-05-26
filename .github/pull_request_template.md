## 요약

<!-- 무엇을, 왜 변경했는지 (불릿 1~3개). 사용자·서비스 관점으로 작성 -->

-

## 변경 유형

<!-- PR 제목의 type과 동일하게 하나만 체크. 형식: <type>(<scope>): <설명> -->

- [ ] `feat` — 새 기능
- [ ] `fix` — 버그 수정
- [ ] `docs` — 문서만
- [ ] `style` — 포맷·스타일 (로직 변경 없음)
- [ ] `refactor` — 리팩터링
- [ ] `perf` — 성능 개선
- [ ] `test` — 테스트만
- [ ] `build` / `ci` / `chore` — 빌드·CI·기타 유지보수

## 라벨

<!-- 필수: PR 제목 type과 맞는 type:* 하나. 해당 시 area:* 추가 -->

- [ ] `type:feat` / `type:fix` / `type:docs` / `type:chore` / 기타 ([docs/PR_CONVENTION.md](../docs/PR_CONVENTION.md) 참고)
- [ ] `area:ui` / `area:api` / `area:db` / `area:cron` / `area:lib` (해당 시)

## 관련 이슈

<!-- Closes #123 / Refs #123 — 없으면 "해당 없음" -->

해당 없음

## 스크린샷 / 녹화

<!-- UI 변경 시 필수 (데스크톱·모바일). 없으면 "해당 없음" -->

해당 없음

## 체크리스트

- [ ] PR 제목이 [Conventional Commits](https://www.conventionalcommits.org/) 형식 ([docs/COMMIT_CONVENTION.md](../docs/COMMIT_CONVENTION.md))
- [ ] **PR 본문을 한글로** 작성함
- [ ] 브랜치 커밋이 [docs/COMMIT_CONVENTION.md](../docs/COMMIT_CONVENTION.md)를 따름
- [ ] `npm run build` 통과
- [ ] `.env.local`·시크릿 미커밋
- [ ] DB 스키마 변경 시 `npm run db:push` 필요 여부 명시

## 리뷰어 참고

<!-- 배포 방법, 후속 작업 등 — 없으면 "해당 없음" -->

해당 없음
