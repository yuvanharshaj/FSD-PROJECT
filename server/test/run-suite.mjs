import { run } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const recordResults = process.argv.includes('--record');

process.env.FORCE_MEMORY_DB = 'true';

const files = [
  path.join(__dirname, 'unit.test.mjs'),
  path.join(__dirname, 'integration.test.mjs'),
  path.join(__dirname, 'system.test.mjs')
];

const results = [];
let passed = 0;
let failed = 0;

const startTime = Date.now();

const stream = run({
  files,
  concurrency: false,
  timeout: 60000
});

for await (const event of stream) {
  if (event.type === 'test:pass' && event.data.nesting === 0) {
    const match = event.data.name.match(/^\[([A-Z]+-\d+)\]\s*(.*)$/);
    if (!match) continue;
    const id = match[1];
    const title = match[2];
    const category = id.startsWith('UT') ? 'Unit' : id.startsWith('IT') ? 'Integration' : 'System';
    const durationMs = Math.round(event.data.details?.duration_ms || 0);
    passed++;
    results.push({ id, category, title, status: 'PASS', durationMs });
    console.log(`PASS ${id} (${durationMs}ms): ${title}`);
  } else if (event.type === 'test:fail' && event.data.nesting === 0) {
    const match = event.data.name.match(/^\[([A-Z]+-\d+)\]\s*(.*)$/);
    if (!match) continue;
    const id = match[1];
    const title = match[2];
    const category = id.startsWith('UT') ? 'Unit' : id.startsWith('IT') ? 'Integration' : 'System';
    const durationMs = Math.round(event.data.details?.duration_ms || 0);
    failed++;
    const errMsg = event.data.details?.error?.message || 'Test assertion failed';
    results.push({ id, category, title, status: 'FAIL', durationMs, error: errMsg });
    console.error(`FAIL ${id} (${durationMs}ms): ${title} -> ${errMsg}`);
  }
}

const totalDurationMs = Date.now() - startTime;
const sorted = results.sort((a, b) => a.id.localeCompare(b.id));

console.log('\n=====================================================');
console.log(` SmartPark Automated Test Suite: ${passed}/${passed + failed} PASSED (${totalDurationMs}ms)`);
console.log('=====================================================');

if (recordResults) {
  const outDir = path.resolve(__dirname, '..', '..', 'docs', 'sepm');
  fs.mkdirSync(outDir, { recursive: true });
  const summary = {
    executedAt: new Date().toISOString(),
    command: 'npm test',
    runner: 'node --test (Node.js v24 built-in test runner)',
    databaseMode: 'mongodb-memory-server (offline seeded)',
    totalAutomated: passed + failed,
    passed,
    failed,
    durationMs: totalDurationMs,
    byCategory: {
      Unit: {
        total: sorted.filter((r) => r.category === 'Unit').length,
        passed: sorted.filter((r) => r.category === 'Unit' && r.status === 'PASS').length
      },
      Integration: {
        total: sorted.filter((r) => r.category === 'Integration').length,
        passed: sorted.filter((r) => r.category === 'Integration' && r.status === 'PASS').length
      },
      System: {
        total: sorted.filter((r) => r.category === 'System').length,
        passed: sorted.filter((r) => r.category === 'System' && r.status === 'PASS').length
      }
    },
    cases: sorted
  };
  fs.writeFileSync(path.join(outDir, 'test-results.json'), JSON.stringify(summary, null, 2));
  console.log(`Recorded results to ${path.join(outDir, 'test-results.json')}`);
}

process.exit(failed > 0 ? 1 : 0);
