import type { MigrationRule } from './types.js';
export const notNullNoDefaultRule: MigrationRule = {
  id: 'not-null-no-default',
  description: 'Flags ADD COLUMN ... NOT NULL without a DEFAULT expression.',
  check(sql) {
    if (/ALTER\s+TABLE\s+.+\s+ADD\s+COLUMN\s+.+\bNOT\s+NULL\b/i.test(sql) && !/\bDEFAULT\b/i.test(sql)) {
      return { rule: 'not-null-no-default', severity: 'error', statement: sql, reason: 'Adding a NOT NULL column without DEFAULT fails on populated tables and takes heavy locks.', recommendation: 'Use expand/contract: add nullable column, backfill rows in batches, then add NOT NULL constraint.' };
    }
    return null;
  },
};
