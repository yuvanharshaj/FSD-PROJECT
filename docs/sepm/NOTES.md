# SEPM Repository Audit & Measurement Notes (24CS51)

1. **Derivation of 4 Increments from Git History**:
   - The repository originated as a 5th-semester FSD case study executed in three distinct functional commits on `2026-11-07` (`e156818`, `6726af5`, `669d41b`) followed by FSD report commits (`ad3b9fa`..`9830970`) ending `2026-11-08`.
   - When converted into the `24CS51` SEPM mini-project on `2026-12-09`, those three natural software stages became Increments 1–3, and the bug fixes, expanded automated test suite, and `/project-management` module became Increment 4 on branch `sepm-mini-project`.
   - No git commits were squashed, rewritten, or back-dated.

2. **Team Authorship & Role Assignment Protocol**:
   - `git shortlog -s -n -e HEAD` shows all 22 repository commits pushed under `yuvanharshaj <yuvanharshaj@gmail.com>`.
   - Per team confirmation (`2026-12-09`), assigned academic SEPM roles are recorded for SIVANESAN S (`Requirements & Planning`), SHREYAS M (`Frontend Review & UAT`), V MADHUSUDHAN (`QA, Effort & Risk Analysis`), and YUVAN HARSHAJ (`Core Full-Stack & SCM`), while Git authorship metrics stay strictly factual in SCM logs.
   - Formal college review dates and viva evaluation sign-off dates in Schedule Table 5.2 and Fig 5.2 remain marked `TO BE CONFIRMED BY TEAM`.

3. **Lines of Code (KLOC) Counting Scope**:
   - Measured cleanly after freezing all `.js`, `.mjs`, `.jsx`, `.css`, `.html` code files (including `ProjectManagement.jsx` and all 34 automated tests).
   - Explicitly excluded: `node_modules/`, `dist/`, `build/`, `backups/`, `bin/`, `.git/`, `.vercel/`, `package-lock.json`, and documentation/binary files under `docs/`.
   - Result: **9515 executable code lines (9.515 KLOC)** across **66 files**.

4. **Bugs Uncovered & Fixed During Test Expansion**:
   - **Concurrent Double-Booking TOCTOU (`ST-03` failure before fix)**: `Booking.findOne` + `Booking.create` allowed 5 parallel overlapping requests to all succeed (5 !== 1). Fixed using an atomic `Slot.findOneAndUpdate` mutex lock (`lockExpiresAt`) plus a partial unique MongoDB index in `Booking.js`.
   - **Midnight Boundary Bypass in `checkOperatingHours`**: Daytime lots (e.g. `06:00`–`23:00`) previously permitted bookings starting `22:30` today and ending `01:30` tomorrow because minute-of-day wrapped. Fixed with strict same-calendar-day verification for daytime schedules.
   - **Public Signup Role Escalation**: `authController.register` previously honored `role` from `req.body`. Locked public registration to `role: 'user'`.
   - **FindParking Filter & Live Count Wiring**: `GET /api/lots` now returns live `availableSlotsCount` and `slotTypes` so vehicle filters and lot availability bars show real database values.
