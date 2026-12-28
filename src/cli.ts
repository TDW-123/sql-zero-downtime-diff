import { readFileSync } from 'node:fs';
import { diffSchemas } from './index.js';

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log('sql-zd-diff v1.0.0\nUsage: sql-zd-diff <old.sql> <new.sql> [--dialect postgres|sqlite|mysql] [--json]');
  process.exit(0);
}
if (argv.includes('--version') || argv.includes('-v')) { console.log('1.0.0'); process.exit(0); }
const files = argv.filter((a) => !a.startsWith('--'));
const [oldFile, newFile] = files;
if (!oldFile || !newFile) { console.error('Provide <old.sql> and <new.sql>.'); process.exit(1); }
const dIdx = argv.indexOf('--dialect');
const dialectArg = argv[dIdx + 1];
const dialect = dIdx !== -1 && (dialectArg === 'sqlite' || dialectArg === 'mysql') ? dialectArg : 'postgres';
const result = diffSchemas(readFileSync(oldFile, 'utf8'), readFileSync(newFile, 'utf8'), { dialect });
if (argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
else {
  console.log(result.sql || '-- No schema changes.');
  for (const w of result.warnings) console.error(`[${w.severity.toUpperCase()}] ${w.rule}: ${w.reason}\n  Fix: ${w.recommendation}`);
}
if (!result.safe) process.exit(1);
