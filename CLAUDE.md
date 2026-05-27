# Claude Code — WallBrief

@AGENTS.md

## Commits

When creating git commits, **strictly follow** [docs/COMMIT_CONVENTION.md](docs/COMMIT_CONVENTION.md) (Conventional Commits 1.0.0).

Example: `feat(ui): add subscribe dialog validation`

Do not commit unless the user explicitly asks.

## Pull requests

When creating pull requests, **strictly follow** [docs/PR_CONVENTION.md](docs/PR_CONVENTION.md).

- Title: `docs: PR 템플릿 추가` (Conventional Commits + **한글** 설명)
- Body: `.github/pull_request_template.md` 섹션을 **한글로** 모두 작성
- Base: `develop`

Do not open a PR unless the user explicitly asks.

## Releases

When bumping versions, editing `CHANGELOG.md`, tagging, or drafting GitHub Releases, **strictly follow** [docs/RELEASE_CONVENTION.md](docs/RELEASE_CONVENTION.md).

- SemVer + Keep a Changelog + [.github/RELEASE_TEMPLATE.md](.github/RELEASE_TEMPLATE.md)
- Do not tag or publish a release unless the user explicitly asks.
