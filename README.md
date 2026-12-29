# sql-zero-downtime-diff

[![CI](https://github.com/TDW-123/sql-zero-downtime-diff/actions/workflows/ci.yml/badge.svg)](https://github.com/TDW-123/sql-zero-downtime-diff/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)

**Zero-dependency SQL schema diff generator and table-lock safety linter catching downtime-causing Postgres & SQLite migrations before deploy.**

## Why This Exists

One innocent `CREATE INDEX` without `CONCURRENTLY` or `ADD COLUMN ... NOT NULL` without a default can lock a production Postgres table and take your API offline. `sql-zero-downtime-diff` generates the diff SQL and flags every risky statement with safe expand/contract guidance.

## Benchmark

Measured on Node.js (`npm run bench`):

| Workload | Total Time | Throughput |
| --- | ---: | --- |
| 5,000 SQL schema diffs + 6 lock rules | 57.52 ms | **86,926 diffs/sec** |

## Quick Start

```bash
npx sql-zd-diff schema-v1.sql schema-v2.sql --dialect postgres
npx sql-zd-diff schema-v1.sql schema-v2.sql --json
```

Use `--ignore-rule <id>` to suppress a specific rule, for example `--ignore-rule not-null-no-default`. Repeat the option to suppress more than one. Suppressed findings are excluded from the report and from the safety result and exit code; only remaining error findings cause exit 1. Unknown or missing rule IDs are rejected.

## Contributing

Add a new migration safety rule in 2 minutes — see [CONTRIBUTING.md](CONTRIBUTING.md).

## 15 Good First Issues

1. Add `rename-column` safety rule warning about rolling deploy mismatches
2. Add `rename-table` rule
3. Add `drop-index-concurrently` rule for Postgres
4. Add `add-unique-constraint` table-lock rule
5. Add `check-constraint-not-valid` rule for Postgres
6. Add `set-not-null` without CHECK constraint rule
7. Add `mysql` dialect rules (`ALGORITHM=INPLACE`)
8. Add `--safe-rewrite` flag emitting multi-step expand/contract SQL templates
9. Add `lock_timeout` / `statement_timeout` preamble generator
10. Add `DROP INDEX` diff generation
11. Add Prisma `schema.prisma` input support
12. Add Drizzle schema diff integration guide
13. Add GitHub Actions PR comment formatter
14. Add `--ignore-rule` CLI suppression flag
15. Add support for `ENUM` value additions/removals

## License

[MIT](LICENSE) © TDW-123
