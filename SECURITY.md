# 보안 정책

WallBrief는 **무료·오픈 도구만**으로 운영하는 개인/소규모 프로젝트입니다. 보안 이슈를 발견하시면 아래로 연락해 주세요.

## 제보 방법

- **GitHub Security Advisory (권장):** 저장소 → **Security** → **Report a vulnerability**
- **이슈:** 민감한 내용(키·토큰·개인정보)은 **공개 이슈에 올리지 말고** Advisory 또는 비공개 연락을 사용해 주세요.

## 다루는 범위

- 인증·권한 우회 (Cron `CRON_SECRET`, 구독 API 등)
- SQL injection, XSS, CSRF 등 웹 취약점
- 시크릿·`.env` 유출 경로
- 의존성 알려진 취약점 (Dependabot PR 참고)

## 다루지 않는 범위

- OpenAI·Finnhub·Resend 등 **외부 API** 자체의 장애/정책
- Vercel·Neon 플랫폼 인프라 장애
- 사회공학, 물리적 접근

## 시크릿 관리

- `.env.local`·API 키는 **절대 커밋하지 않습니다** ([`.env.example`](.env.example)만 참고)
- Vercel·Neon·Resend 대시보드에서만 프로덕션 시크릿 설정
- CI에는 시크릿을 넣지 않습니다 ([`.github/workflows/ci.yml`](.github/workflows/ci.yml))

## 응답

- 확인 후 **7일 이내** 1차 회신을 목표로 합니다 (1인 프로젝트 기준).
- 수정 후 공개 시점은 제보자와 협의합니다.

## 의존성

- [Dependabot](https://github.com/dependabot)으로 npm·GitHub Actions 업데이트 PR을 받습니다.
- merge 전 `CI` 워크플로가 통과해야 합니다 (branch protection 설정 후).
