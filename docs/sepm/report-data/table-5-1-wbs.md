# Table 5.1: Work Breakdown Structure (WBS)

| WBS ID | Work Package | Deliverable / Code Artifacts | Increment | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1.1.1 | Requirements & Process Selection | docs/sepm/requirements.md (14 FR, 7 NFR), Table 2.1, Table 3.1, Fig 3.1 | Increment 4 | COMPLETED |
| 1.1.2 | Effort, Schedule & Risk Analysis | LOC/KLOC count (9.521 KLOC), Basic COCOMO Tables 5.3/5.4, Gantt Fig 5.2, Risk Register Table 5.5 | Increment 4 | COMPLETED |
| 1.1.3 | Configuration Management & Demo Docs | docs/sepm/SCM.md, NOTES.md, DEMO.md, Annotated Git Tags inc-1..inc-4, Report CSV/MD Tables | Increment 4 | COMPLETED |
| 1.2.1 | Database Modeling & Seeding | User, ParkingLot, Slot, Booking schemas (ER Fig 1.2), seed.js (130 slots), backup/restore scripts | Increment 1 & 3 | COMPLETED |
| 1.2.2 | Auth & Facility Management APIs | authController, lotController, RBAC middleware, profile/password updates | Increment 1 & 3 | COMPLETED |
| 1.2.3 | Reservation & Concurrency Engine | bookingController (atomic Slot mutex lock, operating hours check, fare rounding, cancellation) | Increment 1 & 4 | COMPLETED |
| 1.3.1 | Discovery, Map & Slot Grid UI | Landing.jsx, FindParking.jsx (Leaflet Map + filters), LotDetails.jsx, SlotGrid.jsx (10s poll) | Increment 2 & 4 | COMPLETED |
| 1.3.2 | Booking Checkout, QR & PDF Pass | BookingConfirm.jsx, MyBookings.jsx, TicketModal.jsx, pdfTicket.js (A5 PDF export) | Increment 2 & 3 | COMPLETED |
| 1.3.3 | Admin Dashboard & SEPM Portal | AdminDashboard.jsx (Recharts + CRUD) & ProjectManagement.jsx (11 read-only SEPM tabs) | Increment 2 & 4 | COMPLETED |
| 1.4.1 | Security Hardening & Validation Parity | Helmet, express-mongo-sanitize, CORS, rate-limit, shared validators.js rules | Increment 1 & 3 | COMPLETED |
| 1.4.2 | Zero-Setup Local & Serverless Config | --local-db offline mode, server/api/index.js, Vercel configs | Increment 3 & 4 | COMPLETED |
| 1.5.1 | Automated Unit, Integration & System Tests | server/test/unit.test.mjs (12), integration.test.mjs (14), system.test.mjs (8) | Increment 4 | COMPLETED |
| 1.5.2 | Cross-Viewport E2E & UAT Verification | Playwright check across 390/768/1440px, desktop/mobile screenshots, AT-01..AT-06 checklist | Increment 4 | COMPLETED |
