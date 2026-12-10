# Table 5.4: Module LOC Breakdown, Basic COCOMO (Organic) & Actual Effort Comparison

| Metric / Module | Scope / Formula | Measured / Calculated Value |
| :--- | :--- | :--- |
| Frontend Client UI (React/Vite/Tailwind) | client/src/**, client/index.html, client/*.config.js | 33 files, 5711 LOC (5.711 KLOC) |
| Backend API, Models & Security | server/src/** (excl. seed.js), server/api/** | 21 files, 1553 LOC (1.553 KLOC) |
| Automated Testing & E2E Verification | server/test/**, test-e2e.js, verify-prod.js | 8 files, 1924 LOC (1.924 KLOC) |
| Database Seed & Operations Scripts | server/src/seed.js, server/scripts/** | 4 files, 327 LOC (0.327 KLOC) |
| Total Measured Size | Sum across all 4 modules (excl. node_modules/dist/lockfiles/docs) | 9515 LOC (9.515 KLOC) |
| COCOMO Effort (E) | 2.4 * (9.515)^1.05 | 25.56 Person-Months |
| COCOMO Duration (D) | 2.5 * (25.56)^0.38 | 8.57 Months |
| COCOMO Average Staffing (P) | 25.56 / 8.57 | 2.98 Persons |
| Actual Team Size | Team roster vs git authorship | 4 members (team-confirmed roles; 1 primary git author recorded in repo logs) |
| Actual Elapsed Duration | 2026-11-07 10:31 IST to 2026-12-09 (branch sepm-mini-project) | 32 calendar days (3 active commit days; 26 commits) |
