# Vehicle Parking Management System (SmartPark)

**Course**: 24CS51 Software Engineering & Project Management  
**Branch**: `sepm-mini-project` (built on top of the FSD prototype without modifying `main`)  
**Repository**: [https://github.com/yuvanharshaj/FSD-PROJECT](https://github.com/yuvanharshaj/FSD-PROJECT)

## Overview

SmartPark is a three-tier web application for browsing urban parking facilities, inspecting time-window slot availability, creating conflict-checked reservations with digital QR/PDF tickets, and managing facility analytics.

## One-Command Local Run

Prerequisites: Node.js v18+ and npm v9+. No external MongoDB installation or cloud account is required; `--local-db` automatically launches `mongodb-memory-server` and seeds 4 users, 4 Bengaluru parking lots, 130 slots, and 15 sample bookings.

```bash
git clone -b sepm-mini-project https://github.com/yuvanharshaj/FSD-PROJECT.git
cd FSD-PROJECT
npm run install:all
npm run dev
```

- **Frontend URL**: `http://localhost:5173`
- **Backend API Base**: `http://localhost:5000/api`
- **Project Management Portal**: `http://localhost:5173/project-management`
- **Demo Accounts**: Driver (`user@smartpark.com` / `User@123`), Admin (`admin@smartpark.com` / `Admin@123`) via 1-click demo buttons on `/login`.
- Environment variable templates are provided in `.env.example`, `server/.env.example`, and `client/.env.example` (no secret values are committed).

## Project Management Evidence (`/project-management` and `docs/sepm/`)

- **UI Route**: `/project-management` displays 11 read-only tabs driven strictly by [`docs/sepm/sepm-data.json`](docs/sepm/sepm-data.json):
  Overview | Process Model | Increments | Requirements & Traceability | WBS | Schedule & Gantt | Effort | Risks | Configuration Management | QA & Tools | Testing.
- **Process Model**: Incremental Process Model across 4 tagged commits (`inc-1-backend-api`, `inc-2-react-ui`, `inc-3-hardening-deploy`, `inc-4-sepm-platform`).
- **Measured Code Size**: 9515 LOC (9.515 KLOC) across 66 source files (excluding `node_modules`, build artifacts, lockfiles, backups, and docs).
- **Basic COCOMO (Organic)**: Effort = 25.56 Person-Months, Duration = 8.57 Months, Average Staffing = 2.98 Persons.
- **Documentation & Artifacts**:
  - [`docs/sepm/requirements.md`](docs/sepm/requirements.md) — Functional (`FR1`–`FR14`) and Non-Functional (`NFR1`–`NFR7`) requirements mapped to code and test IDs.
  - [`docs/sepm/SCM.md`](docs/sepm/SCM.md) — Branching rules, annotated tags, and contributor logs.
  - [`docs/sepm/NOTES.md`](docs/sepm/NOTES.md) — Increment derivation notes, LOC scope, and team confirmation disclosures.
  - [`docs/sepm/DEMO.md`](docs/sepm/DEMO.md) — 5-minute localhost evaluation walkthrough.
  - [`docs/sepm/figures/`](docs/sepm/figures/) — Architecture, ER schema, Process Model, Increments, WBS, and Gantt diagrams (`SVG` and `PNG`).
  - [`docs/sepm/report-data/`](docs/sepm/report-data/) — Plain Markdown and CSV exports of Tables `1.1`, `2.1`, `3.1`, `5.1`, `5.2`, `5.3`, `5.4`, `5.5`, `5.6`, `6.1`, and `6.2`.

## Directory Structure

```text
FSD-PROJECT/
├── client/                  React 18 + Vite + Tailwind SPA (/project-management UI included)
├── server/                  Node.js / Express REST API, Mongoose models, seed & backup scripts
│   ├── src/                 App, local/serverless entrypoints, controllers, middleware, models, routes
│   └── test/                Unit (12), Integration (14), System (8), Smoke (10) & Validation (14) suites
├── docs/sepm/               SEPM data JSON, test results, figures, screenshots, MD/CSV report tables
├── .env.example             Sample environment configuration (empty MONGO_URI = offline in-memory DB)
└── package.json             Root scripts: npm run dev, npm test, npm run build
```

## Automated Verification & Tests

Run the full automated suite offline (uses `mongodb-memory-server`):

```bash
npm test                     # Executes 34 tests (12 Unit, 14 Integration, 8 System)
npm run test:smoke           # Executes 10 core endpoint smoke assertions
npm run test:validation      # Executes 14 strict input/validation negative checks
npm run build                # Builds client production bundle (Vite)
```

Current recorded automated status: **34/34 tests PASSED** (`docs/sepm/test-results.json`).

## Team & Supervision

- **Course**: 24CS51 Software Engineering & Project Management
- **Guide**: Dr Pavan G P, Associate Professor, Dept. of CSE, EPCET
- **Team Members**:
  - SIVANESAN S (`1EP24CS124`) — *Requirements & Planning*: Requirements Analysis, WBS & Schedule Documentation
  - SHREYAS M (`1EP24CS143`) — *Frontend Review & UAT*: Frontend UI Review, Diagrams & Test Checklist Verification
  - V MADHUSUDHAN (`1EP24CS163`) — *QA, Effort & Risk Analysis*: QA Matrix, Risk Analysis, COCOMO & Report Tables
  - YUVAN HARSHAJ (`1EP24CS181`) — *Core Full-Stack & SCM*: Full-Stack Development, Architecture, Automated Testing & SCM (22 Git commits via `yuvanharshaj@gmail.com`)
