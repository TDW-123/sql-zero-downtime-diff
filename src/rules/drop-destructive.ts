import type { MigrationRule } from './types.js';
export const dropDestructiveRule: MigrationRule = {
  id: 'drop-destructive',
  description: 'Flags irreversible DROP TABLE and DROP COLUMN statements.',
  check(sql) {
    if (/^DROP\s+TABLE\b/i.test(sql) || /\bDROP\s+COLUMN\b/i.test(sql)) {
      return { rule: 'drop-destructive', severity: 'error', statement: sql, reason: 'Dropping tables or columns breaks running application instances during rolling deploys.', recommendation: 'Stop reading/writing in code first, deploy, and drop in a follow-up migration.' };
    }
    return null;
  },
};
