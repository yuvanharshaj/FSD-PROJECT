# SmartPark — 5-Minute Live Evaluation Demo Guide (Localhost)

This click-path demonstrates the entire application offline with zero external database dependencies.

## 0. One-Command Startup (0:00 – 0:30)
```bash
git clone -b sepm-mini-project https://github.com/yuvanharshaj/FSD-PROJECT.git
cd FSD-PROJECT
npm run install:all
npm run dev
```
- Wait for `SmartPark Server listening on port 5000` (`Mode: Local Offline (In-Memory Auto-Seeded)`) and `VITE ready` at `http://localhost:5173`.

## 1. Driver Booking Journey (0:30 – 2:00)
1. Open **http://localhost:5173**. Confirm the 4 Bengaluru parking lots load automatically with live free slot counts (`X of Y free`).
2. Click **Sign In** -> click **Try as Driver** (`user@smartpark.com`). Notice instant redirect to `/find`.
3. On `/find`, type `Koramangala` in the search box, test vehicle chip filters (**Car / Bike / EV / Accessible**), and toggle **Map View** vs **List View**.
4. Click **Book this spot** on any facility -> inspects the color-coded interactive `SlotGrid` (Green = Free, Blue = Selected, Red = Booked, Gray = Maintenance).
5. Pick a duration chip (**2 hours**), click any **FREE** slot, and click **Book this spot (...)**.
6. Enter/verify Indian plate `KA03KZ7273`, select **Pay at Entry (Demo)**, and click **Confirm & Book Spot**.
7. Verify QR code rendering and click **Download PDF Ticket** (saves `SmartPark-Ticket-SPK-XXXXXX.pdf`).

## 2. Cancellation & RBAC Gate (2:00 – 3:00)
1. Click **My Bookings** in the top navigation bar, verify the newly booked reservation under **Upcoming**, click **Cancel**, and confirm **Yes, Cancel Booking**.
2. Manually navigate to `/admin` while signed in as a Driver -> confirm the friendly **Admin Access Required** protection page is displayed.

## 3. Admin Analytics & Maintenance Control (3:00 – 4:00)
1. Click **Switch to Admin Demo** (or go to `/login` -> **Try as Admin**).
2. Inspect live stat cards (`Today's Revenue`, `Live Occupancy`, `Total Bookings`) and the 7-day Recharts bar/line visualization.
3. Under **Manage Facilities**, click **Slots** on any facility and toggle a stall from **ACTIVE** to **MNT** (Maintenance). Reopen that lot as a driver to confirm the stall is unavailable.

## 4. SEPM Project Management Portal (4:00 – 5:00)
1. Click **Project Management** in the main navbar (`/project-management`).
2. Step across the 11 tabs:
   - **Overview** -> Title, Team, Guide (`Prof. Madhu Shree R`), `Table 1.1`, `Fig 1.1` Architecture, `Fig 1.2` ER Schema.
   - **Process Model** -> Incremental selection justification (`Table 2.1`, `Table 3.1`, `Fig 3.1`).
   - **Increments & WBS & Gantt** -> Verified commit timeline (`Fig 4.1`, `Fig 5.1`, `Fig 5.2`, `Table 5.2`).
   - **Effort** -> Exact measured `9.521 KLOC` per module + live Basic COCOMO (`Organic`: `25.58 PM`, `8.57 mo`, `2.98 persons`) beside actual git duration.
   - **Requirements & Traceability** + **Testing** -> Live `34/34 PASSED` test matrix (`UT-xx`, `IT-xx`, `ST-xx`, `AT-xx`).
   - Toggle **Dark Mode** in the top header to confirm full theme support.
