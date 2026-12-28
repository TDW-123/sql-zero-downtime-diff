# Contributing to sql-zero-downtime-diff

## First PR in 2 Minutes
1. Create `src/rules/<rule>.ts` implementing `MigrationRule`.
2. Register it in `src/rules/registry.ts`.
3. Add a test in `tests/diff.test.mjs`.
4. Run `npm run typecheck && npm run build && npm test`.
5. Open a PR.
