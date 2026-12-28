import type { MigrationRule } from './types.js';
export const foreignKeyNotValidRule: MigrationRule = {
  id: 'foreign-key-not-valid',
  description: 'Flags ADD CONSTRAINT ... FOREIGN KEY without NOT VALID on Postgres.',
  check(sql, dialect) {
    if (dialect === 'postgres' && /ADD\s+CONSTRAINT\s+.+\s+FOREIGN\s+KEY\b/i.test(sql) && !/\bNOT\s+VALID\b/i.test(sql)) {
      return { rule: 'foreign-key-not-valid', severity: 'warning', statement: sql, reason: 'Adding a foreign key without NOT VALID locks both tables while scanning all rows.', recommendation: 'Add with NOT VALID first, then run ALTER TABLE ... VALIDATE CONSTRAINT separately.' };
    }
    return null;
  },
};
