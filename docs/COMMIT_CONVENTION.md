# Commit Convention

WallBrief follows **[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)** — the de facto standard used by Angular, Vue, Terraform, and most top-tier open-source projects.

All commits (human and AI) **must** comply with this document.

---

## Format

```
<type>(<scope>)!: <description>

[optional body]

[optional footer(s)]
```

| Part | Required | Rules |
|------|----------|--------|
| `type` | Yes | See [Types](#types) |
| `scope` | Recommended | See [Scopes](#scopes) |
| `!` | No | Breaking change marker (before `:`) |
| `description` | Yes | Imperative, lowercase, no trailing period, ≤72 chars |
| `body` | No | Wrap at 72 chars; explain **why**, not only what |
| `footer` | No | `BREAKING CHANGE:`, `Refs:`, `Co-authored-by:` |

---

## Types

| Type | When to use |
|------|-------------|
| `feat` | New user-facing capability |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, whitespace, no logic change |
| `refactor` | Code change without feature or fix |
| `perf` | Performance improvement |
| `test` | Tests only |
| `build` | Build system, dependencies |
| `ci` | CI/CD, GitHub Actions, Vercel |
| `chore` | Maintenance (tooling, configs) not covered above |
| `revert` | Reverts a previous commit |

---

## Scopes

Use a **single lowercase** scope when the change is localized:

| Scope | Area |
|-------|------|
| `web` | Next.js pages, layouts, routing |
| `ui` | Components, styles, design system |
| `api` | Route handlers (`src/app/api`) |
| `db` | Drizzle schema, migrations, seeds |
| `cron` | Scheduled jobs, briefing pipeline |
| `lib` | Shared utilities, services |
| `deps` | Dependency bumps only |
| `config` | ESLint, TS, Tailwind, env examples |

Omit scope only when the change spans many areas equally.

---

## Description rules

1. **Imperative mood** — as if completing: “If applied, this commit will…”
   - ✅ `add archive pagination`
   - ❌ `added archive pagination`, `adds pagination`
2. **Lowercase** first letter (proper nouns excepted: `NVDA`, `WallBrief`)
3. **No period** at the end of the subject line
4. **≤72 characters** for the subject line
5. **English** for type, scope, and subject (team standard; body may include Korean context if needed)

---

## Body and footers

Separate subject from body with a **blank line**.

```text
fix(api): handle missing briefings table in dev

Fall back to mock data when Neon schema is not migrated yet,
so local onboarding does not require db:push first.

Refs: #12
```

### Breaking changes

```text
feat(db)!: rename briefings.date to briefing_date

BREAKING CHANGE: Drizzle column renamed; run db:push before deploy.
```

### Revert

```text
revert: feat(ui): add mobile nav sheet

This reverts commit a1b2c3d4.
```

---

## Examples

```text
feat(ui): add mobile navigation sheet
fix(web): load hero image from public assets
docs: add commit convention for ai agents
style(ui): align header spacing with pencil spec
refactor(lib): extract db fallback helper
perf(web): enable isr for home briefing page
test(api): cover subscribe route validation
build(deps): add pretendard for korean fallback
ci: add vercel cron for daily briefing
chore: tag v0.1.0 baseline
```

---

## Commit granularity

- **One logical change per commit** — easy to review and revert
- Do **not** mix `feat` + `fix` in one commit
- WIP commits on feature branches are allowed; **squash to conventional messages before merging to `master`**

---

## Branches (reference)

| Branch | Purpose |
|--------|---------|
| `master` | Production-ready |
| `design/*` | Design / UI experiments |
| `feature/*` | Features |
| `fix/*` | Bugfixes |

---

## AI agents

Cursor, Claude Code, Codex, and other assistants **must** read this file before creating any git commit.

For pull requests, see [PR_CONVENTION.md](./PR_CONVENTION.md).  
For releases, see [RELEASE_CONVENTION.md](./RELEASE_CONVENTION.md).

Quick checklist:

- [ ] Conventional Commits format
- [ ] Valid `type` and scope
- [ ] Imperative, lowercase subject ≤72 chars
- [ ] No secrets in commit message
- [ ] User explicitly requested commit (unless project rule says otherwise)

---

## References

- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)
- [Angular commit message guidelines](https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md)
