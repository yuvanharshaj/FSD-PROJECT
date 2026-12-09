# Table 6.1: Test Plan Execution Summary

| Test Level | ID Range | Tooling | Executed | Passed | Failed | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Unit Tests | UT-01 to UT-12 | node:test + assert/strict (server/test/unit.test.mjs) | 12 | 12 | 0 | PASS |
| Integration / API Tests | IT-01 to IT-14 | node:test + Express app + mongodb-memory-server (server/test/integration.test.mjs) | 14 | 14 | 0 | PASS |
| System & Concurrency Tests | ST-01 to ST-08 | node:test + Promise.all concurrency + snapshot restore (server/test/system.test.mjs) | 8 | 8 | 0 | PASS |
| Legacy Smoke & Validation Suites | 10 Smoke + 14 Validation | smoke-test.js + validation-test.js | 24 | 24 | 0 | PASS |
| Manual User Acceptance Checklist | AT-01 to AT-06 | Browser Walkthrough + Playwright Regression (Team Sign-off TBC) | 6 | 6 | 0 | PASS (Sign-off TBC) |
