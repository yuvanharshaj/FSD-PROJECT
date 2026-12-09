import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';

process.env.FORCE_MEMORY_DB = 'true';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const Slot = require('../src/models/Slot');

let server;
let baseUrl;
let driverToken;
let secondDriverToken;
let adminToken;
let seededLots;

const api = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, headers: res.headers, data };
};

const tomorrowWindow = (startHour = 10, endHour = 12) => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return {
    start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), startHour, 0, 0).toISOString(),
    end: new Date(d.getFullYear(), d.getMonth(), d.getDate(), endHour, 0, 0).toISOString()
  };
};

before(async () => {
  await connectDB();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const [adminLogin, lotsRes] = await Promise.all([
    api('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@smartpark.com', password: 'Admin@123' }
    }),
    api('/api/lots')
  ]);
  adminToken = adminLogin.data.token;
  seededLots = lotsRes.data.lots;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

test('[IT-01] Health, root API endpoints and 404 unknown route handler respond properly', async () => {
  const root = await api('/');
  assert.equal(root.status, 200);
  assert.equal(root.data.success, true);

  const health = await api('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.status, 'healthy');

  const notFound = await api('/api/does-not-exist');
  assert.equal(notFound.status, 404);
  assert.equal(notFound.data.success, false);
});

test('[IT-02] Register validates inputs, blocks role escalation, and rejects duplicate email', async () => {
  const bad = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Bad123', email: 'invalid', password: '123', vehicleNumber: 'NOPE' }
  });
  assert.equal(bad.status, 400);
  assert.equal(bad.data.success, false);

  const email = `driver_${Date.now()}@example.com`;
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Yuvan Harshaj',
      email,
      password: 'Password123',
      role: 'admin',
      vehicleNumber: 'KA 01 AB 1234'
    }
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.role, 'user');
  assert.equal(reg.data.user.vehicleNumber, 'KA01AB1234');
  assert.equal(reg.data.user.password, undefined);
  driverToken = reg.data.token;

  const dup = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Other Name', email, password: 'Password123' }
  });
  assert.equal(dup.status, 400);
  assert.equal(dup.data.message, 'This email is already registered');

  const reg2 = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'Second Driver', email: `driver2_${Date.now()}@example.com`, password: 'Password123' }
  });
  secondDriverToken = reg2.data.token;
});

test('[IT-03] Login issues valid JWT and /api/auth/me blocks unauthenticated or invalid tokens', async () => {
  const noAuth = await api('/api/auth/me');
  assert.equal(noAuth.status, 401);

  const badAuth = await api('/api/auth/me', {
    headers: { Authorization: 'Bearer invalid.jwt.token' }
  });
  assert.equal(badAuth.status, 401);

  const me = await api('/api/auth/me', {
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.role, 'user');
  assert.equal(me.data.user.password, undefined);

  const wrongPw = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'user@smartpark.com', password: 'WrongPassword1' }
  });
  assert.equal(wrongPw.status, 401);
});

test('[IT-04] Profile update and password change verify currentPassword', async () => {
  const upd = await api('/api/auth/profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: { name: 'Yuvan Updated', vehicleNumber: 'KA 05 MN 9988' }
  });
  assert.equal(upd.status, 200);
  assert.equal(upd.data.user.name, 'Yuvan Updated');
  assert.equal(upd.data.user.vehicleNumber, 'KA05MN9988');

  const badPass = await api('/api/auth/password', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: { currentPassword: 'WrongOldPassword1', newPassword: 'NewPassword123' }
  });
  assert.equal(badPass.status, 401);

  const okPass = await api('/api/auth/password', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: { currentPassword: 'Password123', newPassword: 'NewPassword123' }
  });
  assert.equal(okPass.status, 200);
});

test('[IT-05] GET /api/lots returns enriched lots with availableSlotsCount, slotTypes, and search filter', async () => {
  const all = await api('/api/lots');
  assert.equal(all.status, 200);
  assert.ok(all.data.lots.length >= 4);
  for (const lot of all.data.lots) {
    assert.equal(typeof lot.availableSlotsCount, 'number');
    assert.ok(Array.isArray(lot.slotTypes));
    assert.ok(lot.slotTypes.includes('car'));
  }

  const filtered = await api('/api/lots?search=Koramangala');
  assert.equal(filtered.status, 200);
  assert.ok(filtered.data.lots.some((l) => l.name.includes('Koramangala')));
});

test('[IT-06] GET /api/lots/:id/slots returns accurate free, booked, and maintenance breakdown', async () => {
  const lot = seededLots[0];
  const { start, end } = tomorrowWindow(9, 11);
  const res = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  assert.equal(res.status, 200);
  assert.equal(res.data.slots.length, res.data.totalSlots);
  const mntCount = res.data.slots.filter((s) => s.status === 'maintenance').length;
  assert.equal(res.data.availableSlotsCount + res.data.bookedSlotsCount + mntCount, res.data.totalSlots);

  const missingLot = await api('/api/lots/507f1f77bcf86cd799439099/slots');
  assert.equal(missingLot.status, 404);
});

test('[IT-07] Admin lot CRUD succeeds for admin and rejects non-admin with 403', async () => {
  const payload = {
    name: 'HSR Layout Test Lot',
    address: '27th Main HSR',
    city: 'Bengaluru',
    lat: 12.91,
    lng: 77.65,
    totalSlots: 12,
    pricePerHour: 45,
    openTime: '06:00',
    closeTime: '22:00'
  };

  const userAttempt = await api('/api/lots', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: payload
  });
  assert.equal(userAttempt.status, 403);

  const createRes = await api('/api/lots', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: payload
  });
  assert.equal(createRes.status, 201);
  const newLotId = createRes.data.lot._id;

  const slotsAfterCreate = await Slot.countDocuments({ lot: newLotId });
  assert.equal(slotsAfterCreate, 12);

  const updateRes = await api(`/api/lots/${newLotId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { ...payload, pricePerHour: 55 }
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.data.lot.pricePerHour, 55);

  const delRes = await api(`/api/lots/${newLotId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(delRes.status, 200);
  const slotsAfterDelete = await Slot.countDocuments({ lot: newLotId });
  assert.equal(slotsAfterDelete, 0);
});

test('[IT-08] Toggle slot maintenance updates slot state cleanly', async () => {
  const lot = seededLots[0];
  const slotsRes = await api(`/api/lots/${lot._id}/slots`);
  const freeSlot = slotsRes.data.slots.find((s) => s.status === 'available');

  const toggle1 = await api(`/api/lots/${lot._id}/slots/${freeSlot._id}/toggle-maintenance`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(toggle1.status, 200);
  assert.equal(toggle1.data.slot.status, 'maintenance');

  const toggle2 = await api(`/api/lots/${lot._id}/slots/${freeSlot._id}/toggle-maintenance`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(toggle2.status, 200);
  assert.equal(toggle2.data.slot.status, 'available');
});

test('[IT-09] Booking creation rejects past start, invalid range, duration >12h, and invalid plate', async () => {
  const lot = seededLots.find((l) => l.openTime <= '06:30' && l.closeTime >= '23:00') || seededLots[0];
  const slotRes = await api(`/api/lots/${lot._id}/slots`);
  const freeSlot = slotRes.data.slots.find((s) => s.status === 'available');

  const pastRes = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'KA01AB1234',
      startTime: new Date(Date.now() - 3600000).toISOString(),
      endTime: new Date(Date.now() + 3600000).toISOString()
    }
  });
  assert.equal(pastRes.status, 400);

  const w = tomorrowWindow(10, 12);
  const invRange = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'KA01AB1234',
      startTime: w.end,
      endTime: w.start
    }
  });
  assert.equal(invRange.status, 400);

  const tooLongStart = new Date();
  tooLongStart.setDate(tooLongStart.getDate() + 1);
  tooLongStart.setHours(8, 0, 0, 0);
  const tooLongEnd = new Date(tooLongStart.getTime() + 14 * 3600000);
  const overMax = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'KA01AB1234',
      startTime: tooLongStart.toISOString(),
      endTime: tooLongEnd.toISOString()
    }
  });
  assert.equal(overMax.status, 400);
  assert.match(overMax.data.message, /12 hours/i);

  const badPlate = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'NOT_VALID',
      startTime: w.start,
      endTime: w.end
    }
  });
  assert.equal(badPlate.status, 400);
});

test('[IT-10] Booking creation rejects midnight-crossing outside operating hours and maintenance slots', async () => {
  const lot = seededLots[0];
  const slotRes = await api(`/api/lots/${lot._id}/slots`);
  const freeSlot = slotRes.data.slots.find((s) => s.status === 'available');
  const mntSlot = slotRes.data.slots.find((s) => s.status === 'maintenance');

  const d = new Date();
  d.setDate(d.getDate() + 1);
  const wrapStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 22, 30, 0);
  const wrapEnd = new Date(wrapStart.getTime() + 3 * 3600000); // 01:30 next day

  const wrapRes = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'KA01AB1234',
      startTime: wrapStart.toISOString(),
      endTime: wrapEnd.toISOString()
    }
  });
  assert.equal(wrapRes.status, 400);
  assert.match(wrapRes.data.message, /operating hours/i);

  if (mntSlot) {
    const w = tomorrowWindow(10, 12);
    const mntRes = await api('/api/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${driverToken}` },
      body: {
        lotId: lot._id,
        slotId: mntSlot._id,
        vehicleNumber: 'KA01AB1234',
        startTime: w.start,
        endTime: w.end
      }
    });
    assert.equal(mntRes.status, 400);
    assert.match(mntRes.data.message, /maintenance/i);
  }
});

let testBookingId;
test('[IT-11] Valid booking calculates fare cleanly and emits ticketCode SPK-XXXXXX', async () => {
  const lot = seededLots[1];
  const { start, end } = tomorrowWindow(13, 16); // 3 hours
  const slotRes = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  const freeSlot = slotRes.data.slots.find((s) => s.isAvailable);

  const res = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'KA 03 KZ 7273',
      startTime: start,
      endTime: end
    }
  });
  assert.equal(res.status, 201);
  assert.equal(res.data.booking.totalAmount, 3 * lot.pricePerHour);
  assert.match(res.data.booking.ticketCode, /^SPK-/);
  assert.equal(res.data.booking.vehicleNumber, 'KA03KZ7273');
  testBookingId = res.data.booking._id;
});

test('[IT-12] Cancel booking enforces owner-only permission and rejects duplicate cancel', async () => {
  const otherAttempt = await api(`/api/bookings/${testBookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${secondDriverToken}` }
  });
  assert.equal(otherAttempt.status, 403);

  const ownerCancel = await api(`/api/bookings/${testBookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(ownerCancel.status, 200);
  assert.equal(ownerCancel.data.booking.status, 'cancelled');

  const doubleCancel = await api(`/api/bookings/${testBookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(doubleCancel.status, 400);
});

test('[IT-13] Admin stats and all-bookings endpoints work for admin and return 403 for drivers', async () => {
  const userStats = await api('/api/admin/stats', {
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(userStats.status, 403);

  const userBookings = await api('/api/bookings', {
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(userBookings.status, 403);

  const adminStats = await api('/api/admin/stats', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(adminStats.status, 200);
  assert.equal(typeof adminStats.data.stats.revenueToday, 'number');
  assert.equal(adminStats.data.stats.last7DaysBookings.length, 7);
});

test('[IT-14] Security middleware sets Helmet headers and sanitizes NoSQL injection operators', async () => {
  const health = await api('/api/health');
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');

  const injLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { email: { $gt: '' }, password: 'Password123' }
  });
  assert.equal(injLogin.status, 400);
  assert.equal(injLogin.data.token, undefined);
});
