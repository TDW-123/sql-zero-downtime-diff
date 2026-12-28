import { performance } from 'node:perf_hooks';
import { diffSchemas } from '../dist/index.mjs';
const v1 = 'CREATE TABLE users (id INT PRIMARY KEY, email VARCHAR(255) NOT NULL);';
const v2 = 'CREATE TABLE users (id INT PRIMARY KEY, email TEXT NOT NULL, role TEXT NOT NULL);\nCREATE INDEX idx_users_role ON users (role);';
const iterations = 5000;
const start = performance.now();
for (let i = 0; i < iterations; i += 1) diffSchemas(v1, v2);
const elapsedMs = performance.now() - start;
console.log(JSON.stringify({ workload: '5,000 SQL schema diffs + 6 lock rules', elapsedMs: Number(elapsedMs.toFixed(2)), diffsPerSec: Math.round((iterations / elapsedMs) * 1000) }, null, 2));
