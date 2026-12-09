# Software Requirements Specification & Traceability (SmartPark — 24CS51)

All requirements below were extracted from the implemented routes, models, UI views, and executed test cases.

## Functional Requirements (FR1 - FR14)

- **FR1** (Increment 1): User registration with validated name, email, strong password, optional Indian plate, duplicate check, and default user role
  - Implementation: `POST /api/auth/register | server/src/controllers/authController.js, validators.js, client/src/pages/LoginRegister.jsx`
  - Verification: `UT-01, UT-02, UT-03, IT-02 | AT-01` -> **PASS**
- **FR2** (Increment 1): JWT login authentication, 7-day token issuance, GET /api/auth/me hydration, and HTTP 401 session redirect
  - Implementation: `POST /api/auth/login, GET /api/auth/me | authController.js, middleware/auth.js, client/src/context/AuthContext.jsx, services/api.js`
  - Verification: `UT-08, IT-03 | AT-01` -> **PASS**
- **FR3** (Increment 1): Role-based authorization restricting admin routes to admin role (403 for drivers) and gating UI routes
  - Implementation: `authorize('admin') | server/src/middleware/auth.js, client/src/components/ProtectedRoute.jsx`
  - Verification: `UT-10, IT-07, IT-12, IT-13 | AT-05` -> **PASS**
- **FR4** (Increment 1): Public lot discovery with live availableSlotsCount, slotTypes, search, max price, type filter, and Leaflet Map toggle
  - Implementation: `GET /api/lots, GET /api/lots/:id | lotController.js, FindParking.jsx, Landing.jsx, LotCard.jsx`
  - Verification: `IT-05, ST-02 | AT-02` -> **PASS**
- **FR5** (Increment 2): Interactive time-window slot picker showing FREE/BUSY/MNT states, duration chips (1h/2h/4h), and 10-second polling
  - Implementation: `GET /api/lots/:id/slots | lotController.js, LotDetails.jsx, SlotGrid.jsx`
  - Verification: `IT-06, ST-02, ST-04 | AT-02` -> **PASS**
- **FR6** (Increment 1): Booking creation enforcing future start, end > start, max 12h, same-day operating hours (reject midnight wrap), and ceil(hours)*rate fare
  - Implementation: `POST /api/bookings | bookingController.js, BookingConfirm.jsx`
  - Verification: `UT-05, UT-06, UT-07, UT-12, IT-09, IT-10, IT-11 | AT-03` -> **PASS**
- **FR7** (Increment 1): Atomic double-booking concurrency lock preventing simultaneous overlapping bookings on the same slot
  - Implementation: `Slot.findOneAndUpdate lock + Booking partial unique index | bookingController.js, Slot.js, Booking.js`
  - Verification: `ST-03 | AT-03` -> **PASS**
- **FR8** (Increment 2): Reservation tabs (Upcoming/Past/Cancelled), owner-only pre-start cancellation, and lazy completed status transition
  - Implementation: `GET /api/bookings/my, PATCH /api/bookings/:id/cancel | bookingController.js, Booking.js, MyBookings.jsx, BookingCard.jsx`
  - Verification: `UT-09, IT-12, ST-02, ST-06 | AT-04` -> **PASS**
- **FR9** (Increment 3): Digital QR entry ticket modal, browser print, and portrait A5 white-background PDF pass export via jsPDF + qrcode
  - Implementation: `client/src/utils/pdfTicket.js, TicketModal.jsx, BookingConfirm.jsx`
  - Verification: `UT-07, IT-11 | AT-03 (UI verified)` -> **PASS**
- **FR10** (Increment 3): Authenticated user profile editing (name, vehicle plate) and password change verifying current password
  - Implementation: `PUT /api/auth/profile, PUT /api/auth/password | authController.js, Profile.jsx`
  - Verification: `IT-04 | AT-01` -> **PASS**
- **FR11** (Increment 2): Admin dashboard stats (revenueToday, occupancyRate, totalBookings, 7-day history), Recharts, and paginated booking table
  - Implementation: `GET /api/admin/stats, GET /api/bookings | adminController.js, bookingController.js, AdminDashboard.jsx, StatCard.jsx`
  - Verification: `IT-13, ST-07 | AT-05` -> **PASS**
- **FR12** (Increment 3): Admin facility CRUD (cascading slot create/delete) and per-slot maintenance status toggling
  - Implementation: `POST/PUT/DELETE /api/lots, PATCH /api/lots/:id/slots/:slotId/toggle-maintenance | lotController.js, AdminDashboard.jsx`
  - Verification: `UT-04, IT-07, IT-08, ST-04, ST-05 | AT-05` -> **PASS**
- **FR13** (Increment 1): Database seed script (4 users, 4 Bengaluru lots, 130 slots, 15 bookings) plus JSON backup and restore utilities
  - Implementation: `server/src/seed.js, server/scripts/backup.js, server/scripts/restore.js`
  - Verification: `ST-01, ST-08 | AT-06` -> **PASS**
- **FR14** (Increment 4): Read-only /project-management portal with 11 SEPM tabs, live COCOMO computation, and repository-verified tables/figures
  - Implementation: `GET /project-management | client/src/pages/ProjectManagement.jsx, App.jsx, Navbar.jsx, docs/sepm/sepm-data.json`
  - Verification: `UT-01, UT-02, UT-03, UT-04 | AT-06 (Playwright 390/768/1440px)` -> **PASS**

## Non-Functional Requirements (NFR1 - NFR7)

- **NFR1** (Increment 1): Security defense: 10-round Bcrypt hashing, redacted User passwords, Helmet headers, Mongo sanitize, CORS & tiered rate limiters
  - Implementation: `server/src/app.js, authRoutes.js, models/User.js, middleware/auth.js`
  - Verification: `UT-08, UT-10, IT-02, IT-03, IT-14 | AT-05` -> **PASS**
- **NFR2** (Increment 3): Identical validation rules across client and backend plus centralized structured HTTP error handling without stack trace exposure
  - Implementation: `client/src/utils/validators.js, server/src/middleware/validators.js, server/src/middleware/errorHandler.js`
  - Verification: `UT-01, UT-02, UT-03, UT-04, UT-11, IT-02, IT-09 | AT-01` -> **PASS**
- **NFR3** (Increment 4): One-command offline local runtime (--local-db mongodb-memory-server + auto-seed) and stateless serverless Vercel compatibility
  - Implementation: `package.json, server/src/index.js, server/src/config/db.js, server/api/index.js, Booking.js toJSON`
  - Verification: `UT-09, IT-01, ST-06 | AT-06` -> **PASS**
- **NFR4** (Increment 2): Database query indexing (compound slot/time index and lot/slotNumber unique index) and 10s real-time UI sync
  - Implementation: `Booking.js, Slot.js, LotDetails.jsx`
  - Verification: `IT-06, ST-03 | AT-02` -> **PASS**
- **NFR5** (Increment 2): Responsive layout across 390px, 768px, and 1440px viewports with light/dark theme persistence and ARIA attributes
  - Implementation: `Navbar.jsx, ThemeContext.jsx, tailwind.config.js, ProjectManagement.jsx`
  - Verification: `UT-01 | AT-06 (Playwright 390/768/1440px)` -> **PASS**
- **NFR6** (Increment 3): Snapshot backup/restore durability preserving password hashes and relational ObjectIds across all 4 collections
  - Implementation: `server/scripts/backup.js, server/scripts/restore.js`
  - Verification: `ST-08 | AT-06` -> **PASS**
- **NFR7** (Increment 4): Maintainability & verification: modular MVC/React separation, annotated Git increment tags, and 34 automated Node tests
  - Implementation: `server/test/run-suite.mjs, docs/sepm/SCM.md, docs/sepm/sepm-data.json`
  - Verification: `UT-01, IT-01, ST-01 | AT-06` -> **PASS**
