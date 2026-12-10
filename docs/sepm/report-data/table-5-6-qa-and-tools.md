# Table 5.6: Quality Assurance Standards & Engineering Toolchain

| Category | Tool / Standard | Command / Version | Purpose | Status |
| :--- | :--- | :--- | :--- | :--- |
| Unit / API / System Testing | Node.js Built-in Test Runner (node:test) | npm test (Node v24.18.0) | Runs 34 automated unit (12), integration (14), and system (8) tests offline with mongodb-memory-server | VERIFIED |
| API & Validation Regression | SmartPark Smoke & Validation Suites | npm run test:smoke; npm run test:validation | Verifies 10 core endpoint journeys and 14 strict schema/regex negative test cases | VERIFIED |
| Browser E2E & Responsiveness | Playwright Chromium (Python) & Puppeteer | Python 3.13 + Playwright | Validates regression flows and all 11 /project-management tabs at 390px, 768px & 1440px (light & dark) | VERIFIED |
| Dependency Security Audit | npm audit (root, server, client) | npm audit | Monitors transitive dependency advisories; 0 new dependencies or vulnerabilities introduced on SEPM branch | VERIFIED |
| Bundling & Production Check | Vite Production Bundler | npm run build (Vite v6.4.5) | Verifies JSX compilation, Tailwind CSS purge, and SVG/JSON bundling across 2430 modules | VERIFIED |
| Security Middleware | Helmet, CORS, Mongo-Sanitize, Rate-Limit | server/src/app.js | Sets secure headers, strips NoSQL $gt operators, enforces 30 req/15m auth throttle and JWT RBAC | VERIFIED |
| Version Control & Baselines | Git Annotated Tags & Branch Isolation | git tag -a inc-1..inc-4 | Tracks 24 commits cleanly across 4 increment tags without altering main | VERIFIED |
