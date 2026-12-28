import { dropDestructiveRule } from './drop-destructive.js';
import { foreignKeyNotValidRule } from './foreign-key-not-valid.js';
import { mysqlOnlineDdlRule } from './mysql-online-ddl.js';
import { nonConcurrentIndexRule } from './non-concurrent-index.js';
import { notNullNoDefaultRule } from './not-null-no-default.js';
import { typeNarrowingRule } from './type-narrowing.js';
import type { MigrationRule } from './types.js';
import { volatileDefaultRule } from './volatile-default.js';

export function createDefaultRules(): MigrationRule[] {
  return [
    notNullNoDefaultRule,
    nonConcurrentIndexRule,
    dropDestructiveRule,
    typeNarrowingRule,
    volatileDefaultRule,
    foreignKeyNotValidRule,
    mysqlOnlineDdlRule,
  ];
}

export { dropDestructiveRule, foreignKeyNotValidRule, mysqlOnlineDdlRule, nonConcurrentIndexRule, notNullNoDefaultRule, typeNarrowingRule, volatileDefaultRule };
export { parseSqlSchema } from './types.js';
export type { MigrationRule, MigrationWarning, SqlColumn, SqlIndex, SqlSchema, SqlTable } from './types.js';
