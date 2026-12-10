# Software Configuration Management (SCM) Plan & Log

## 1. Repository & Branching Policy
- **Repository**: https://github.com/yuvanharshaj/FSD-PROJECT
- **Protected Production Branch (`main`)**: Left completely untouched from Stage 3 / FSD deployment so live Vercel hosting remains unaffected.
- **SEPM Development Branch (`sepm-mini-project`)**: All 24CS51 SEPM changes (bug fixes, 34-test suite, `/project-management` SPA page, diagrams, report data, and screenshots) were developed strictly on this branch.
- **No Force-Push Rule**: Linear commit history maintained cleanly using focused conventional commits (`fix:`, `test:`, `feat:`, `docs:`).

## 2. Annotated Release & Increment Tags
Each increment is pinned to a real, unmodified commit SHA-1 using annotated Git tags (`git tag -a`):

| Tag Name | Commit Hash | Timestamp | Baseline Scope |
| :--- | :--- | :--- | :--- |
| `inc-1-backend-api` | `e156818ae88f5ac0e1e8833d9203b74ef26d066f` | 2026-11-07 10:31:00 +0530 | Express API, Mongoose schemas, auth RBAC, booking rules, seed & smoke suite |
| `inc-2-react-ui` | `6726af5f0e4fff6c5458e9c2e858ac9b3f388cf7` | 2026-11-07 10:45:45 +0530 | React SPA, Leaflet map, 10s SlotGrid, QR checkout & Admin Recharts UI |
| `inc-3-hardening-deploy` | `669d41bf4e1c0f4f58079bfdf23cbb0710f06d26` | 2026-11-07 14:09:59 +0530 | Shared regex validation, A5 PDF tickets, serverless split, Atlas & Vercel |
| `inc-4-sepm-platform` | `c2032ddd2e93f7a9a4947e188171578c6f7172da` | 2026-12-09 22:26:45 +0530 | Race-condition & midnight boundary fixes, 34-test suite, `/project-management` SPA |

*(Follow-up SEPM documentation, tables, report `.docx`, poster `.pdf`, and screenshot assets are finalized cleanly on branch `sepm-mini-project` for a total of 25 commits.)*

## 3. Configuration Items & Exclusions (`.gitignore`)
- Tracked environment templates only: `.env.example`, `server/.env.example`, `client/.env.example`.
- Strictly ignored: `.env`, `.env.local`, `node_modules/`, `dist/`, `build/`, `backups/`, `bin/`, `.vercel/`, `*.log`.

## 4. Change Control & Contributor Attribution
- Prior to branching for 24CS51, 15 commits existed on `main`, all authored by `yuvanharshaj <yuvanharshaj@gmail.com>`.
- Subsequent 10 commits on `sepm-mini-project` were authored under the same Git identity (25 total commits).
- Formal team-confirmed module and QA responsibilities across all 4 students (`SIVANESAN S`, `SHREYAS M`, `V MADHUSUDHAN`, `YUVAN HARSHAJ`) are recorded in `docs/sepm/sepm-data.json` and Overview.
