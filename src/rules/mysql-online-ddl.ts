import type { MigrationRule } from './types.js';

export const mysqlOnlineDdlRule: MigrationRule = {
  id: 'mysql-online-ddl',
  description: 'Flags MySQL ALTER TABLE statements that do not use ALGORITHM=INPLACE and may require a table copy.',
  check(sql, dialect) {
    if (dialect !== 'mysql') return null;
    if (!/^ALTER\s+TABLE\b/i.test(sql)) return null;
    if (/\bALGORITHM\s*=\s*INPLACE\b/i.test(sql)) return null;
    return {
      rule: 'mysql-online-ddl',
      severity: 'warning',
      statement: sql,
      reason: 'MySQL ALTER TABLE without ALGORITHM=INPLACE may fall back to ALGORITHM=COPY, which rebuilds the table and blocks writes during the copy.',
      recommendation: 'Add ALGORITHM=INPLACE (and LOCK=NONE where supported) to avoid a table copy.',
    };
  },
};
