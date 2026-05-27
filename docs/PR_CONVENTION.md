# Pull Request 컨벤션

WallBrief는 **GitHub Flow**를 따르며, PR 제목은 **[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)** 형식을 사용합니다. **PR 본문은 한글**로 작성합니다.

모든 PR(사람·AI)은 [`.github/pull_request_template.md`](../.github/pull_request_template.md)를 사용하고 이 문서를 따라야 합니다.

---

## PR을 여는 시점

1. **`develop`** 에서 브랜치 생성 (`feature/*`, `design/*`, `fix/*`, `docs/*` 등)
2. [COMMIT_CONVENTION.md](./COMMIT_CONVENTION.md)에 맞게 커밋 후 push
3. **`develop`** 로 PR 생성 (일상 통합)
4. 배포 시 **`develop` → `master`** PR로 프로덕션 반영 (Vercel Production)
5. CI·셀프 리뷰 후 merge
6. merge 후 [RELEASE_CONVENTION.md](./RELEASE_CONVENTION.md) — Vercel 확인, semver 태그·GitHub Release, **`master` → `develop` 역머지**

---

## PR 제목

커밋 제목과 **동일한 형식** — Squash merge 시 PR 제목이 최종 커밋 메시지가 됩니다.

```
<type>(<scope>): <설명>
```

| 규칙 | 내용 |
|------|------|
| 형식 | Conventional Commits (`type`, `scope`, `description`) |
| 설명 언어 | **한글** (scope·type은 영문 소문자) |
| 문체 | 명령형, 마침표 없음, 72자 이내 권장 |
| Breaking | `type(scope)!: 설명` + 본문에 `BREAKING CHANGE:` |

### 예시

```
docs: PR 템플릿 및 컨벤션 문서 추가
feat(ui): 모바일 내비게이션 시트 추가
fix(api): 스키마 없을 때 목업 데이터로 폴백
```

---

## PR 본문 (한글 필수)

GitHub가 [`.github/pull_request_template.md`](../.github/pull_request_template.md)로 본문을 채웁니다. **섹션을 삭제하지 말고**, 해당 없으면 `해당 없음`으로 적습니다.

| 섹션 | 용도 |
|------|------|
| **요약** | 무엇을, 왜 바꿨는지 (불릿 1~3개) |
| **변경 유형** | 주요 type 하나만 체크 |
| **라벨** | `type:*` 필수, `area:*` 해당 시 |
| **관련 이슈** | `Closes #123` / `Refs #123` |
| **스크린샷** | UI 변경 시 필수 |
| **체크리스트** | merge 전 확인 |

### 요약 작성 팁

- 파일명보다 **사용자·운영 관점** 영향을 먼저
- Breaking change는 명시
- 디자인·문서는 `wallbrief.pen`, `docs/*` 링크

---

## 라벨 (필수)

| 라벨 | 용도 |
|------|------|
| `type:feat` | 새 기능 |
| `type:fix` | 버그 수정 |
| `type:docs` | 문서·에이전트 규칙 |
| `type:style` | 포맷만 |
| `type:refactor` | 리팩터링 |
| `type:perf` | 성능 |
| `type:test` | 테스트 |
| `type:build` | 빌드·의존성 |
| `type:ci` | CI/CD |
| `type:chore` | 기타 유지보수 |

**Area (해당 시):** `area:ui` · `area:api` · `area:db` · `area:cron` · `area:lib`

```bash
gh pr edit <번호> --add-label "type:docs" --add-label "area:ui"
```

PR 제목의 `type`과 `type:*` 라벨은 반드시 일치해야 합니다.

---

## 브랜치 이름

```
<type>/<짧은-케밥-설명>
```

예: `design/refresh`, `docs/commit-convention`, `feature/archive-search`

---

## Merge 방식

| 방식 | 권장 |
|------|------|
| **Squash and merge** | 기본 — `develop`에 커밋 1개 |
| Rebase and merge | 선형 히스토리 선호 시 |

Squash 시 **PR 제목 = 최종 커밋 제목**이 되도록 제목을 다듬습니다.

---

## 작성자 체크리스트

- [ ] PR 제목이 Conventional Commits 형식
- [ ] **본문 전체 한글** (코드·식별자·URL 제외)
- [ ] 템플릿 모든 섹션 작성
- [ ] `npm run build` 통과
- [ ] `.env.local`·시크릿 미포함
- [ ] UI 변경 시 스크린샷 (데스크톱·모바일)
- [ ] 스키마 변경 시 `npm run db:push` 안내

---

## AI 에이전트

`gh pr create` 또는 GitHub PR 생성 전:

1. 이 문서와 [COMMIT_CONVENTION.md](./COMMIT_CONVENTION.md) 확인
2. **본문은 한글로** 템플릿 전체 작성 (빈 템플릿 금지)
3. PR 제목: Conventional Commits + **한글 설명**
4. 대상 브랜치: **`develop`** (프로덕션 릴리스만 `master`)
5. `type:*` (+ `area:*`) 라벨 부착
6. 사용자가 PR 생성을 **명시적으로 요청**한 경우에만 생성

### `gh` 예시

```bash
gh pr create --base develop --head docs/commit-convention \
  --title "docs: PR 템플릿 및 컨벤션 문서 추가" \
  --body-file pr-body.md
```

`pr-body.md`는 템플릿 구조를 따르되 **한글로 채운 완성본**이어야 합니다.

---

## 참고

- [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)
- [Release convention](./RELEASE_CONVENTION.md) — SemVer, CHANGELOG, GitHub Releases
