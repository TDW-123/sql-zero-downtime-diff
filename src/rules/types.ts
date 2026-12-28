export interface SqlColumn {
  readonly name: string;
  readonly type: string;
  readonly notNull: boolean;
  readonly defaultExpr?: string | undefined;
  readonly raw: string;
}

export interface SqlTable {
  readonly name: string;
  readonly columns: Map<string, SqlColumn>;
}

export interface SqlIndex {
  readonly name: string;
  readonly table: string;
  readonly columns: string;
  readonly unique: boolean;
  readonly concurrent: boolean;
}

export interface SqlSchema {
  readonly tables: Map<string, SqlTable>;
  readonly indexes: Map<string, SqlIndex>;
}

export interface MigrationWarning {
  readonly rule: string;
  readonly severity: 'warning' | 'error';
  readonly statement: string;
  readonly reason: string;
  readonly recommendation: string;
}

export interface MigrationRule {
  readonly id: string;
  readonly description: string;
  check(sql: string, dialect: 'postgres' | 'sqlite' | 'mysql'): MigrationWarning | null;
}

export function parseSqlSchema(sql: string): SqlSchema {
  const tables = new Map<string, SqlTable>();
  const indexes = new Map<string, SqlIndex>();
  const cleaned = sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

  for (const match of cleaned.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`]?([\w.]+)["`]?\s*\(([\s\S]*?)\)\s*;/gi)) {
    const tableName = (match[1] ?? '').toLowerCase();
    const body = match[2] ?? '';
    const columns = new Map<string, SqlColumn>();
    for (const part of body.split(/,(?![^(]*\))/)) {
      const line = part.trim();
      if (!line || /^(?:PRIMARY\s+KEY|UNIQUE|CONSTRAINT|FOREIGN\s+KEY|CHECK)\b/i.test(line)) continue;
      const colMatch = /^["`]?(\w+)["`]?\s+([A-Za-z]+(?:\s*\([^)]*\))?)(.*)$/i.exec(line);
      if (!colMatch?.[1] || !colMatch[2]) continue;
      const colName = colMatch[1].toLowerCase();
      const colType = colMatch[2].trim().toUpperCase();
      const rest = colMatch[3] ?? '';
      const notNull = /\bNOT\s+NULL\b/i.test(rest);
      const defMatch = /\bDEFAULT\s+([^\s,]+(?:\([^)]*\))?)/i.exec(rest);
      columns.set(colName, { name: colName, type: colType, notNull, defaultExpr: defMatch?.[1], raw: line });
    }
    tables.set(tableName, { name: tableName, columns });
  }

  for (const match of cleaned.matchAll(/CREATE\s+(UNIQUE\s+)?INDEX\s+(CONCURRENTLY\s+)?(?:IF\s+NOT\s+EXISTS\s+)?["`]?(\w+)["`]?\s+ON\s+["`]?([\w.]+)["`]?\s*\(([^)]+)\)\s*;/gi)) {
    const name = (match[3] ?? '').toLowerCase();
    indexes.set(name, {
      name,
      table: (match[4] ?? '').toLowerCase(),
      columns: (match[5] ?? '').trim(),
      unique: Boolean(match[1]),
      concurrent: Boolean(match[2]),
    });
  }

  return { tables, indexes };
}
