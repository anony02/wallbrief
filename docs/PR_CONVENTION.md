# Pull Request Convention

WallBrief follows **GitHub Flow** with PR titles aligned to **[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)** — the same standard used by Angular, React, Kubernetes, and Vercel.

All pull requests (human and AI) **must** use the template at [`.github/pull_request_template.md`](../.github/pull_request_template.md) and comply with this document.

---

## When to open a PR

1. Branch from `master` (e.g. `feature/*`, `design/*`, `fix/*`, `docs/*`)
2. Push commits that follow [COMMIT_CONVENTION.md](./COMMIT_CONVENTION.md)
3. Open a PR into **`master`** (never the reverse)
4. Merge after CI/checks and self-review (1-person teams included)

---

## PR title

Use the **same format as commit subjects** — squash merges use the PR title as the final commit.

```
<type>(<scope>): <description>
```

| Rule | Detail |
|------|--------|
| Language | English |
| Mood | Imperative, lowercase, no trailing period |
| Length | ≤72 characters |
| Breaking | `type(scope)!: description` |

### Examples

```
docs: add pull request template and conventions
feat(ui): add mobile navigation sheet
fix(api): fall back to mock data without schema
```

---

## PR description

GitHub auto-fills from `.github/pull_request_template.md`. **Do not delete sections** — write `N/A` if not applicable.

| Section | Purpose |
|---------|---------|
| **Summary** | What changed and why (1–3 bullets) |
| **Type of change** | Check exactly one primary type |
| **Related issues** | `Closes #123` / `Refs #123` |
| **Screenshots** | Required for UI changes |
| **Checklist** | All items checked before merge |

### Summary writing

- Lead with **user impact**, not file names
- Mention breaking changes explicitly
- Link to design/docs when relevant (`wallbrief.pen`, `docs/*`)

---

## Labels (required)

Apply GitHub labels on every PR so filters and release notes stay consistent. Labels mirror [Conventional Commits](./COMMIT_CONVENTION.md) types and project scopes.

### Type labels (pick exactly one)

| Label | When |
|-------|------|
| `type:feat` | New user-facing capability |
| `type:fix` | Bug fix |
| `type:docs` | Documentation or agent rules only |
| `type:style` | Formatting, no logic change |
| `type:refactor` | Refactor without feat/fix |
| `type:perf` | Performance |
| `type:test` | Tests only |
| `type:build` | Build / dependencies |
| `type:ci` | CI/CD |
| `type:chore` | Other maintenance |

Must match the PR title `type` (e.g. title `docs: ...` → label `type:docs`).

### Area labels (optional, one or more)

| Label | When |
|-------|------|
| `area:ui` | Components, styles, `wallbrief.pen` |
| `area:api` | `src/app/api` |
| `area:db` | Drizzle schema, migrations |
| `area:cron` | Scheduled jobs, briefing pipeline |
| `area:lib` | Shared utilities, services |

### CLI

```bash
gh pr edit <number> --add-label "type:docs" --add-label "area:ui"
```

### AI agents

When opening a PR, **always** add the matching `type:*` label and relevant `area:*` labels via `gh pr edit` or the GitHub API.

---

## Branch naming

```
<type>/<short-kebab-description>
```

| Pattern | Example |
|---------|---------|
| `feature/` | `feature/archive-search` |
| `design/` | `design/refresh` |
| `fix/` | `fix/cron-auth` |
| `docs/` | `docs/commit-convention` |

---

## Merge strategy

| Strategy | When |
|----------|------|
| **Squash and merge** | Default — one conventional commit on `master` |
| Rebase and merge | Linear history preferred by maintainer |
| Merge commit | Avoid unless releasing a long-lived branch |

Ensure the **squashed commit title** matches the PR title.

---

## Review checklist (author)

- [ ] PR title follows Conventional Commits
- [ ] Template fully filled out
- [ ] `npm run build` passes locally
- [ ] No secrets, `.env.local`, or credentials in diff
- [ ] UI changes include screenshots (desktop + mobile if layout differs)
- [ ] Database migrations documented in PR body (`npm run db:push`)

---

## AI agents

Before `gh pr create` or opening a PR on GitHub:

1. Read this file and [COMMIT_CONVENTION.md](./COMMIT_CONVENTION.md)
2. Use `.github/pull_request_template.md` for the body (fill every section)
3. Set PR title to conventional format
4. Target branch: **`master`**
5. Only open a PR when the user explicitly requests it

### `gh` example

```bash
gh pr create --base master --head docs/commit-convention \
  --title "docs: add pull request template and conventions" \
  --body-file .github/PULL_REQUEST_TEMPLATE.md
```

Prefer generating a **completed** body file or inline body — not an empty template.

---

## References

- [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)
- [GitHub PR templates](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template)
