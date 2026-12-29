import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

test('CLI ignores only the selected migration rule and derives exit status from remaining findings', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sql-diff-ignore-'));
  try {
    const oldFile = join(dir, 'old.sql');
    const newFile = join(dir, 'new.sql');
    writeFileSync(oldFile, 'CREATE TABLE items (id INT);');
    writeFileSync(newFile, 'CREATE TABLE items (id INT, label TEXT NOT NULL);\nCREATE INDEX idx_items_label ON items (label);');
    const run = (...args) => spawnSync(process.execPath, ['dist/cli.mjs', oldFile, newFile, ...args], { encoding: 'utf8' });

    const baseline = run();
    assert.equal(baseline.status, 1, baseline.stderr);
    assert.match(baseline.stderr, /not-null-no-default/);
    assert.match(baseline.stderr, /non-concurrent-index/);

    const filtered = run('--ignore-rule', 'not-null-no-default');
    assert.equal(filtered.status, 1, filtered.stderr);
    assert.doesNotMatch(filtered.stderr, /not-null-no-default/);
    assert.match(filtered.stderr, /non-concurrent-index/);
    assert.equal(filtered.stdout, baseline.stdout);

    for (const args of [['--ignore-rule'], ['--ignore-rule', 'unknown-rule']]) {
      const invalid = run(...args);
      assert.notEqual(invalid.status, 0);
      assert.match(invalid.stderr, /known rule ID/i);
    }
    for (const args of [['--dialect', '--ignore-rule', 'not-null-no-default'], ['--ignore-rule', '--dialect', 'postgres']]) {
      const invalid = run(...args);
      assert.notEqual(invalid.status, 0);
      assert.match(invalid.stderr, /Expected --(?:dialect|ignore-rule)/);
      assert.equal(invalid.stdout, '');
    }

    const beforeFiles = spawnSync(process.execPath, ['dist/cli.mjs', '--ignore-rule', 'not-null-no-default', '--dialect', 'postgres', oldFile, newFile, '--json'], { encoding: 'utf8' });
    assert.equal(beforeFiles.status, 1, beforeFiles.stderr);
    assert.deepEqual(JSON.parse(beforeFiles.stdout).warnings.map((w) => w.rule), ['non-concurrent-index']);

    writeFileSync(newFile, 'CREATE TABLE items (id INT, label TEXT NOT NULL);');
    const only = run('--ignore-rule', 'not-null-no-default', '--json');
    assert.equal(only.status, 0, only.stderr);
    const report = JSON.parse(only.stdout);
    assert.equal(report.safe, true);
    assert.deepEqual(report.warnings, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
