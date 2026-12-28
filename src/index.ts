import { createDefaultRules, parseSqlSchema } from './rules/registry.js';
import type { MigrationRule, MigrationWarning } from './rules/types.js';

export interface DiffResult {
  readonly dialect: 'postgres' | 'sqlite' | 'mysql';
  readonly safe: boolean;
  readonly statements: readonly string[];
  readonly warnings: readonly MigrationWarning[];
  readonly sql: string;
}

export function diffSchemas(
  fromSql: string,
  toSql: string,
  options: { readonly dialect?: 'postgres' | 'sqlite' | 'mysql' | undefined; readonly rules?: readonly MigrationRule[] | undefined } = {},
): DiffResult {
  const dialect = options.dialect ?? 'postgres';
  const rules = options.rules ?? createDefaultRules();
  const from = parseSqlSchema(fromSql);
  const to = parseSqlSchema(toSql);
  const statements: string[] = [];

  for (const [tableName, toTable] of to.tables) {
    const fromTable = from.tables.get(tableName);
    if (!fromTable) {
      const cols = [...toTable.columns.values()].map((c) => `  ${c.raw}`).join(',\n');
      statements.push(`CREATE TABLE ${tableName} (\n${cols}\n);`);
      continue;
    }
    for (const [colName, toCol] of toTable.columns) {
      const fromCol = fromTable.columns.get(colName);
      if (!fromCol) {
        statements.push(`ALTER TABLE ${tableName} ADD COLUMN ${toCol.raw};`);
      } else if (fromCol.type !== toCol.type) {
        statements.push(`ALTER TABLE ${tableName} ALTER COLUMN ${colName} TYPE ${toCol.type};`);
      }
    }
    for (const [colName] of fromTable.columns) {
      if (!toTable.columns.has(colName)) {
        statements.push(`ALTER TABLE ${tableName} DROP COLUMN ${colName};`);
      }
    }
  }

  for (const [tableName] of from.tables) {
    if (!to.tables.has(tableName)) {
      statements.push(`DROP TABLE ${tableName};`);
    }
  }

  for (const [idxName, toIdx] of to.indexes) {
    if (!from.indexes.has(idxName)) {
      statements.push(`CREATE ${toIdx.unique ? 'UNIQUE ' : ''}INDEX ${toIdx.concurrent ? 'CONCURRENTLY ' : ''}${idxName} ON ${toIdx.table} (${toIdx.columns});`);
    }
  }

  const warnings: MigrationWarning[] = [];
  for (const stmt of statements) {
    for (const rule of rules) {
      const w = rule.check(stmt, dialect);
      if (w) warnings.push(w);
    }
  }

  return {
    dialect,
    safe: warnings.every((w) => w.severity !== 'error'),
    statements,
    warnings,
    sql: statements.join('\n\n') + (statements.length ? '\n' : ''),
  };
}

export {
  createDefaultRules, dropDestructiveRule, foreignKeyNotValidRule, mysqlOnlineDdlRule,
  nonConcurrentIndexRule, notNullNoDefaultRule, parseSqlSchema, typeNarrowingRule, volatileDefaultRule,
} from './rules/registry.js';
export type { MigrationRule, MigrationWarning, SqlColumn, SqlIndex, SqlSchema, SqlTable } from './rules/types.js';
