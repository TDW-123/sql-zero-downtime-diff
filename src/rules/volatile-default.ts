import type { MigrationRule } from './types.js';
export const volatileDefaultRule: MigrationRule = {
  id: 'volatile-default',
  description: 'Flags volatile DEFAULT functions (random/uuid/clock_timestamp) on ADD COLUMN.',
  check(sql) {
    if (/ADD\s+COLUMN\b/i.test(sql) && /\bDEFAULT\s+(?:gen_random_uuid|uuid_generate_v4|random|clock_timestamp)\s*\(/i.test(sql)) {
      return { rule: 'volatile-default', severity: 'warning', statement: sql, reason: 'Volatile defaults force full table rewrites on Postgres during ADD COLUMN.', recommendation: 'Add column nullable, backfill in batches, then attach the default for new rows only.' };
    }
    return null;
  },
};
