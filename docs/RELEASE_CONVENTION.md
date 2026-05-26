# Release Convention

WallBrief follows industry-standard release practices used by Angular, React, Kubernetes, and other top-tier open-source projects:

- **[Semantic Versioning 2.0.0](https://semver.org/)** — version numbers
- **[Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)** — [`CHANGELOG.md`](../CHANGELOG.md)
- **[Conventional Commits 1.0.0](https://www.conventionalcommits.org/)** — release notes input ([COMMIT_CONVENTION.md](./COMMIT_CONVENTION.md))

All releases (human and AI) **must** comply with this document.

---

## Version format

```
MAJOR.MINOR.PATCH
```

| Bump | When |
|------|------|
| **MAJOR** | Breaking change for users, operators, or public API (`BREAKING CHANGE:`) |
| **MINOR** | New backward-compatible feature (`feat`) |
| **PATCH** | Backward-compatible bug fix (`fix`, `perf`, `security`) |

Pre-release (optional): `1.2.0-rc.1`, `2.0.0-beta.1`

### `0.y.z` vs `1.0.0`

| Range | Meaning |
|-------|---------|
| `0.y.z` | Pre-production / unstable API |
| `1.0.0+` | First stable production baseline |

**Current production baseline:** `1.0.0` (initial Vercel deploy).

Source of truth: [`package.json`](../package.json) `version` field. Tag must match: `v1.0.0`.

---

## Changelog rules

Edit [`CHANGELOG.md`](../CHANGELOG.md) on every user-facing release.

### Structure (Keep a Changelog)

1. `[Unreleased]` — changes merged to `master` but not released yet
2. `[X.Y.Z] - YYYY-MM-DD` — released versions (newest first)
3. Categories: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`

### Entry rules

- **Imperative mood**, English, one line per change
- Link to PR when available: `(#123)`
- Breaking changes: subsection `### Breaking` under the version
- Do **not** log pure `chore`, `ci`, or internal `refactor` unless operators need to know
- Move items from `[Unreleased]` to the new version section at release time

### Example

```markdown
## [Unreleased]

## [1.1.0] - 2025-06-15

### Added

- archive search by date range (#45)

### Fixed

- fallback to mock data when schema is missing (#42)
```

---

## Release workflow

Applies when cutting a release from `master` (typically after one or more merged PRs).

### 1. Prepare

```bash
git checkout master
git pull origin master
npm run lint
npm run build
```

### 2. Bump version

1. Decide bump from [Conventional Commits](#version-bump-from-commits) since last tag
2. Update `package.json` `version`
3. Move `[Unreleased]` → `[X.Y.Z] - YYYY-MM-DD` in `CHANGELOG.md`
4. Commit:

```text
chore(release): v1.1.0
```

Single commit; include only version + changelog changes.

### 3. Tag and push

```bash
git tag -a v1.1.0 -m "v1.1.0"
git push origin master
git push origin v1.1.0
```

Use **annotated tags** (`-a`). Tag name: `v` + semver (e.g. `v1.0.0`).

### 4. GitHub Release

1. **Releases → Draft a new release**
2. Choose tag `vX.Y.Z`
3. Title: `vX.Y.Z` (or `WallBrief vX.Y.Z`)
4. Body: copy from [`.github/RELEASE_TEMPLATE.md`](../.github/RELEASE_TEMPLATE.md) — fill **한글** highlights; paste `CHANGELOG` section for English detail
5. Or use **Generate release notes** (configured in [`.github/release.yml`](../.github/release.yml))
6. Publish (not pre-release for stable semver)

### 5. Deploy

Vercel deploys from `master` automatically. Verify production after release.

### 6. After `develop` → `master` merge

When production is updated via a **merge commit** PR (#14-style):

1. Confirm Vercel **Production** deployed `master` successfully.
2. Cut a semver release on `master` (steps 1–4 above) if user-facing commits landed since the last tag.
3. **Merge `master` back into `develop`** so both branches share the merge commit and release commit:

   ```bash
   git checkout develop
   git pull origin develop
   git merge origin/master
   git push origin develop
   ```

4. Smoke-test production (`/`, `/archive`, `/article/…`, cron or wait for schedule).

Skipping step 3 leaves `develop` behind `master` and causes noisy or conflicting release PRs later.

---

## Version bump from commits

Since last tag `vA.B.C`:

| Commits since tag | Bump |
|-------------------|------|
| Any `BREAKING CHANGE` or `type!:` | MAJOR |
| Any `feat` | MINOR |
| Only `fix`, `perf`, `security` | PATCH |
| Only `docs`, `chore`, `ci`, `style`, `refactor`, `test` | **No release** (unless policy exception) |

When both `feat` and `fix` exist → **MINOR** (higher bump wins except MAJOR).

---

## GitHub Release body template

Use [`.github/RELEASE_TEMPLATE.md`](../.github/RELEASE_TEMPLATE.md):

- **한글**: 사용자·운영자 관점 하이라이트
- **English**: `CHANGELOG` categories (`Added`, `Fixed`, …)
- Deployment / migration notes when relevant

---

## Branch and PR policy

| Action | Rule |
|--------|------|
| Release commit | Direct on `master` **or** PR `chore/release-vX.Y.Z` |
| Feature work | PR to `master` first; release after merge |
| Hotfix | `fix/*` → PR → merge → PATCH release |

Release PR title (if used):

```
chore(release): v1.1.0
```

---

## AI agents

Cursor, Claude Code, Codex, and other assistants **must** read this file before:

- Bumping `package.json` version
- Editing `CHANGELOG.md`
- Creating git tags
- Drafting GitHub Releases

Quick checklist:

- [ ] SemVer bump matches commits since last tag
- [ ] `CHANGELOG.md` updated (`[Unreleased]` + new version section)
- [ ] `package.json` version matches tag (`vX.Y.Z`)
- [ ] `npm run build` passes
- [ ] Annotated tag `vX.Y.Z` on release commit
- [ ] GitHub Release uses [RELEASE_TEMPLATE.md](../.github/RELEASE_TEMPLATE.md)
- [ ] User explicitly requested release (unless delegated release workflow)
- [ ] No secrets in release notes

Cross-references:

- Commits: [COMMIT_CONVENTION.md](./COMMIT_CONVENTION.md)
- Pull requests: [PR_CONVENTION.md](./PR_CONVENTION.md)
- Deploy: [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## References

- [Semantic Versioning 2.0.0](https://semver.org/)
- [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/)
- [GitHub — Automatically generated release notes](https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes)
