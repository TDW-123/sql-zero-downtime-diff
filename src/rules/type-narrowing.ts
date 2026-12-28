import type { MigrationRule } from './types.js';
export const typeNarrowingRule: MigrationRule = {
  id: 'type-narrowing',
  description: 'Flags ALTER COLUMN ... TYPE changes that trigger full table rewrites.',
  check(sql) {
    if (/ALTER\s+TABLE\s+.+\s+ALTER\s+COLUMN\s+.+\s+(?:SET\s+DATA\s+)?TYPE\b/i.test(sql)) {
      return { rule: 'type-narrowing', severity: 'error', statement: sql, reason: 'Changing column types takes an ACCESS EXCLUSIVE lock and may rewrite the entire table.', recommendation: 'Create a new column, dual-write, backfill, swap reads, then drop the old column.' };
    }
    return null;
  },
};
