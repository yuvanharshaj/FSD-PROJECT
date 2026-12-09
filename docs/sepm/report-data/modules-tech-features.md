# SmartPark Factual Inventory: Modules, Technology Stack & Features

## 1. Software Modules Implemented
1. **Authentication & RBAC Module**: User registration (`POST /api/auth/register`), login (`POST /api/auth/login`), session check (`GET /api/auth/me`), profile/password updates (`PUT /api/auth/profile`, `/password`), JWT verification & `authorize('admin')` role gate (`authController.js`, `middleware/auth.js`, `AuthContext.jsx`).
2. **Facility Discovery & Mapping Module**: Public lot listing (`GET /api/lots`), single lot query (`GET /api/lots/:id`), live vacancy & slot type aggregation, search/price/vehicle-type filters, and Leaflet map markers (`lotController.js`, `Landing.jsx`, `FindParking.jsx`, `LotCard.jsx`).
3. **Interactive Slot Picker & Reservation Engine**: Time-window slot status (`GET /api/lots/:id/slots`), 10-second polling (`LotDetails.jsx`, `SlotGrid.jsx`), atomic slot concurrency lock (`Slot.findOneAndUpdate`), midnight-safe operating hours enforcement, ceil-hour tariff computation (`POST /api/bookings`), lazy read-time completion (`Booking.js` `toJSON` + `syncExpiredStatus`), pre-start cancellation (`PATCH /api/bookings/:id/cancel`).
4. **Digital Pass & Receipt Module**: QR pass modal (`TicketModal.jsx`), browser print styling, portrait A5 PDF generation (`client/src/utils/pdfTicket.js` using `jsPDF` + `qrcode`).
5. **Admin Analytics & Lot Management Module**: Revenue today, occupancy %, 7-day charts (`GET /api/admin/stats`), paginated bookings ledger (`GET /api/bookings`), lot CRUD with cascade slots (`POST/PUT/DELETE /api/lots`), slot maintenance toggle (`PATCH /api/lots/:id/slots/:slotId/toggle-maintenance`) (`AdminDashboard.jsx`, `adminController.js`).
6. **Operations & Database Utilities**: Zero-setup `mongodb-memory-server` auto-seeding fallback (`--local-db`), JSON backup & restore scripts (`server/scripts/backup.js`, `restore.js`), Atlas serverless entrypoint (`server/api/index.js`).
7. **SEPM Project Management Portal (`/project-management`)**: Read-only 11-tab SEPM portal driven by `docs/sepm/sepm-data.json` (`ProjectManagement.jsx`).

## 2. Verified Technology Stack (`package.json`)
- **Frontend**: React `18.3.1`, Vite `6.0.3`, React Router DOM `6.28.0`, Tailwind CSS `3.4.16`, Lucide React `0.468.0`, Axios `1.7.9`, Recharts `2.15.0`, Leaflet `1.9.4` / React-Leaflet `4.2.1`, QRCode `1.5.4` / qrcode.react `4.2.0`, jsPDF `4.2.1`, React Hot Toast `2.4.1`.
- **Backend**: Node.js (`v24.18.0`), Express `4.21.2`, Mongoose `8.9.5`, JSONWebToken `9.0.2`, BcryptJS `2.4.3`, Express-Validator `7.2.1`, Helmet `8.0.0`, CORS `2.8.5`, Express-Mongo-Sanitize `2.2.0`, Express-Rate-Limit `7.5.0`, Dotenv `16.4.7`.
- **Testing & Local DB**: Node built-in `node:test`, `mongodb-memory-server` `10.1.3`, `puppeteer-core` `24.40.0` (root), Python Playwright (local verification only).

## 3. Factual Metrics Summary
- **Source Size**: 9521 Code LOC (9.521 KLOC) across 66 source files.
- **Basic COCOMO (Organic)**: Effort = 25.58 PM | Duration = 8.57 Months | Staffing = 2.98 Persons.
- **Automated Test Execution**: 34/34 Passed (12 Unit, 14 Integration, 8 System) + 10 Smoke + 14 Validation tests.
