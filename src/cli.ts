import { readFileSync } from 'node:fs';
import { createDefaultRules, diffSchemas } from './index.js';

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log('sql-zd-diff v1.0.0\nUsage: sql-zd-diff <old.sql> <new.sql> [--dialect postgres|sqlite] [--json] [--ignore-rule <id>]');
  process.exit(0);
}
if (argv.includes('--version') || argv.includes('-v')) { console.log('1.0.0'); process.exit(0); }
const allRules = createDefaultRules();
const ignored = new Set<string>();
const files: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === '--ignore-rule') {
    const id = argv[++i];
    if (!id || !allRules.some((rule) => rule.id === id)) {
      console.error('Expected --ignore-rule followed by a known rule ID.');
      process.exit(1);
    }
    ignored.add(id);
  } else if (arg === '--dialect') {
    if (!argv[i + 1] || argv[i + 1]?.startsWith('-')) {
      console.error('Expected --dialect followed by postgres or sqlite.');
      process.exit(1);
    }
    i++;
  } else if (arg && !arg.startsWith('--')) {
    files.push(arg);
  }
}
const [oldFile, newFile] = files;
if (!oldFile || !newFile) { console.error('Provide <old.sql> and <new.sql>.'); process.exit(1); }
const dIdx = argv.indexOf('--dialect');
const dialect = dIdx !== -1 && argv[dIdx + 1] === 'sqlite' ? 'sqlite' : 'postgres';
const result = diffSchemas(readFileSync(oldFile, 'utf8'), readFileSync(newFile, 'utf8'), { dialect, rules: allRules.filter((rule) => !ignored.has(rule.id)) });
if (argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
else {
  console.log(result.sql || '-- No schema changes.');
  for (const w of result.warnings) console.error(`[${w.severity.toUpperCase()}] ${w.rule}: ${w.reason}\n  Fix: ${w.recommendation}`);
}
if (!result.safe) process.exit(1);
