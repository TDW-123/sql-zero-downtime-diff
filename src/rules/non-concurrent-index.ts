import type { MigrationRule } from './types.js';
export const nonConcurrentIndexRule: MigrationRule = {
  id: 'non-concurrent-index',
  description: 'Flags CREATE INDEX without CONCURRENTLY on Postgres.',
  check(sql, dialect) {
    if (dialect === 'postgres' && /^CREATE\s+(?:UNIQUE\s+)?INDEX\b/i.test(sql) && !/\bCONCURRENTLY\b/i.test(sql)) {
      return { rule: 'non-concurrent-index', severity: 'error', statement: sql, reason: 'Non-concurrent CREATE INDEX blocks writes (SHARE lock) for the entire build duration.', recommendation: 'Use CREATE INDEX CONCURRENTLY outside a transaction block.' };
    }
    return null;
  },
};
