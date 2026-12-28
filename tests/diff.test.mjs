import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { diffSchemas } from '../dist/index.mjs';

const require = createRequire(import.meta.url);

test('generates SQL migration diff and catches locking/destructive operations', () => {
  const oldSql = `
    CREATE TABLE users (
      id INT PRIMARY KEY,
      email VARCHAR(120) NOT NULL,
      legacy_col TEXT
    );
    CREATE TABLE obsolete_logs (id INT);
  `;
  const newSql = `
    CREATE TABLE users (
      id INT PRIMARY KEY,
      email TEXT NOT NULL,
      bio TEXT NOT NULL,
      token TEXT DEFAULT gen_random_uuid()
    );
    CREATE INDEX idx_users_email ON users (email);
  `;
  const res = diffSchemas(oldSql, newSql, { dialect: 'postgres' });
  assert.equal(res.safe, false);
  const rules = new Set(res.warnings.map((w) => w.rule));
  assert.ok(rules.has('not-null-no-default'));
  assert.ok(rules.has('non-concurrent-index'));
  assert.ok(rules.has('drop-destructive'));
  assert.ok(rules.has('type-narrowing'));
  assert.ok(rules.has('volatile-default'));

  const cjs = require('../dist/index.cjs');
  const safeRes = cjs.diffSchemas(
    'CREATE TABLE items (id INT);',
    'CREATE TABLE items (id INT, note TEXT);\nCREATE INDEX CONCURRENTLY idx_items_note ON items (note);',
    { dialect: 'postgres' },
  );
  assert.equal(safeRes.safe, true);
});
