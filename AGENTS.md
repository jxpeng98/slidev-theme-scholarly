# Agent guide

## Active plan

- Plan: `docs/superpowers/plans/2026-11-30-1.6.0-fix-and-cleanup.md` (single source of truth for the 1.6.0 work).
- Read its collaboration rules (协作约定) first. Claim a task by setting its Owner and Status in `## Tasks`; record completion in `## Handoff log`. Only Claude changes decisions, scope or acceptance criteria.
- Work on branch `release/1.6.0`. Do not push, rewrite history or add remotes.
- Relay configuration: `.agents/relay.toml` (briefs in `docs/superpowers/briefs/`, records in `docs/superpowers/records/`).

## Verification

- `pnpm test` and `pnpm run check` for every task.
- Browser checks (`scripts/check-*.mjs`, later `pnpm run check:features`) need Playwright Chromium, which cannot start inside the macOS sandbox.

## Conventions

- Internal plans and agent files stay in `docs/superpowers/`, which is excluded from the documentation site.
- Public docs are bilingual: `docs/en` and `docs/zh` must keep matching pages.
