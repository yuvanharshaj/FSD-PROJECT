import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

process.env.FORCE_MEMORY_DB = 'true';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const ParkingLot = require('../src/models/ParkingLot');
const Slot = require('../src/models/Slot');
const Booking = require('../src/models/Booking');

let server;
let baseUrl;
let adminToken;
let driverToken;

const api = async (urlPath, options = {}) => {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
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

  const [adminLogin, driverLogin] = await Promise.all([
    api('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@smartpark.com', password: 'Admin@123' }
    }),
    api('/api/auth/login', {
      method: 'POST',
      body: { email: 'user@smartpark.com', password: 'User@123' }
    })
  ]);
  adminToken = adminLogin.data.token;
  driverToken = driverLogin.data.token;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

test('[ST-01] Seeded database integrity covers 4 users, 4 Bengaluru lots, 130 slots, and 15 bookings', async () => {
  const [userCount, lotCount, slotCount, bookingCount] = await Promise.all([
    User.countDocuments(),
    ParkingLot.countDocuments(),
    Slot.countDocuments(),
    Booking.countDocuments()
  ]);
  assert.ok(userCount >= 4);
  assert.ok(lotCount >= 4);
  assert.ok(slotCount >= 130);
  assert.ok(bookingCount >= 15);
});

test('[ST-02] Complete driver lifecycle updates slot occupancy on book and releases on cancel', async () => {
  const lotsRes = await api('/api/lots');
  const lot = lotsRes.data.lots[2];
  const { start, end } = tomorrowWindow(11, 13);

  const beforeSlots = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  const freeSlot = beforeSlots.data.slots.find((s) => s.isAvailable);
  const initialFree = beforeSlots.data.availableSlotsCount;

  const bookRes = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'KA04MK5566',
      startTime: start,
      endTime: end
    }
  });
  assert.equal(bookRes.status, 201);
  const bookingId = bookRes.data.booking._id;

  const duringSlots = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  assert.equal(duringSlots.data.availableSlotsCount, initialFree - 1);
  assert.equal(duringSlots.data.slots.find((s) => s._id === freeSlot._id).isBooked, true);

  const myRes = await api('/api/bookings/my', {
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.ok(myRes.data.bookings.some((b) => b._id === bookingId));

  const cancelRes = await api(`/api/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(cancelRes.status, 200);

  const afterSlots = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  assert.equal(afterSlots.data.availableSlotsCount, initialFree);
  assert.equal(afterSlots.data.slots.find((s) => s._id === freeSlot._id).isAvailable, true);
});

test('[ST-03] Concurrent Promise.all booking race awards exactly 1 reservation and rejects others with 409', async () => {
  const lotsRes = await api('/api/lots');
  const lot = lotsRes.data.lots[0];
  const { start, end } = tomorrowWindow(14, 16);
  const slotsRes = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  const freeSlot = slotsRes.data.slots.find((s) => s.isAvailable);

  const attempts = Array.from({ length: 5 }, (_, idx) =>
    api('/api/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${driverToken}` },
      body: {
        lotId: lot._id,
        slotId: freeSlot._id,
        vehicleNumber: `KA01RC000${idx + 1}`,
        startTime: start,
        endTime: end
      }
    })
  );

  const results = await Promise.all(attempts);
  const created = results.filter((r) => r.status === 201);
  const conflicts = results.filter((r) => r.status === 409);
  assert.equal(created.length, 1);
  assert.equal(conflicts.length, 4);
  assert.equal(conflicts[0].data.message, 'That spot was just taken, please pick another.');
});

test('[ST-04] Admin maintenance override blocks driver booking until slot is restored', async () => {
  const lotsRes = await api('/api/lots');
  const lot = lotsRes.data.lots[3];
  const { start, end } = tomorrowWindow(16, 18);
  const slotsRes = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  const targetSlot = slotsRes.data.slots.find((s) => s.isAvailable);

  await api(`/api/lots/${lot._id}/slots/${targetSlot._id}/toggle-maintenance`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` }
  });

  const blocked = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: targetSlot._id,
      vehicleNumber: 'KA01AB1234',
      startTime: start,
      endTime: end
    }
  });
  assert.equal(blocked.status, 400);

  await api(`/api/lots/${lot._id}/slots/${targetSlot._id}/toggle-maintenance`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` }
  });

  const allowed = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: targetSlot._id,
      vehicleNumber: 'KA01AB1234',
      startTime: start,
      endTime: end
    }
  });
  assert.equal(allowed.status, 201);
});

test('[ST-05] Admin creates facility, edits hourly tariff, driver books slot, and admin cascades deletion', async () => {
  const createRes = await api('/api/lots', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      name: 'Jayanagar 4th Block System Lot',
      address: '11th Main Jayanagar',
      city: 'Bengaluru',
      lat: 12.925,
      lng: 77.583,
      totalSlots: 10,
      pricePerHour: 40,
      openTime: '06:00',
      closeTime: '22:00'
    }
  });
  assert.equal(createRes.status, 201);
  const newLotId = createRes.data.lot._id;

  await api(`/api/lots/${newLotId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      name: 'Jayanagar 4th Block System Lot',
      address: '11th Main Jayanagar',
      city: 'Bengaluru',
      lat: 12.925,
      lng: 77.583,
      pricePerHour: 70,
      openTime: '06:00',
      closeTime: '22:00'
    }
  });

  const { start, end } = tomorrowWindow(10, 12);
  const slotRes = await api(`/api/lots/${newLotId}/slots?start=${start}&end=${end}`);
  const freeSlot = slotRes.data.slots.find((s) => s.isAvailable);

  const bookRes = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: newLotId,
      slotId: freeSlot._id,
      vehicleNumber: 'KA05JY4040',
      startTime: start,
      endTime: end
    }
  });
  assert.equal(bookRes.status, 201);
  assert.equal(bookRes.data.booking.totalAmount, 140);

  const delRes = await api(`/api/lots/${newLotId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(delRes.status, 200);
  assert.equal(await Slot.countDocuments({ lot: newLotId }), 0);
});

test('[ST-06] Lazy serverless completion transitions expired confirmed bookings without background cron', async () => {
  const driver = await User.findOne({ email: 'user@smartpark.com' });
  const lot = await ParkingLot.findOne();
  const slot = await Slot.findOne({ lot: lot._id });

  const expiredBooking = await Booking.create({
    user: driver._id,
    lot: lot._id,
    slot: slot._id,
    vehicleNumber: 'KA04EXP001',
    startTime: new Date(Date.now() - 4 * 3600000),
    endTime: new Date(Date.now() - 3600000),
    totalAmount: lot.pricePerHour * 3,
    status: 'confirmed',
    ticketCode: `SPK-EXP${Date.now().toString().slice(-4)}`
  });

  const myRes = await api('/api/bookings/my', {
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(myRes.status, 200);
  const updatedInDb = await Booking.findById(expiredBooking._id);
  assert.equal(updatedInDb.status, 'completed');

  const cancelExpired = await api(`/api/bookings/${expiredBooking._id}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${driverToken}` }
  });
  assert.equal(cancelExpired.status, 400);
});

test('[ST-07] Admin stats revenueToday, totalBookings, and pagination reflect live reservations accurately', async () => {
  const beforeStats = (
    await api('/api/admin/stats', { headers: { Authorization: `Bearer ${adminToken}` } })
  ).data.stats;

  const lotsRes = await api('/api/lots');
  const lot = lotsRes.data.lots[1];
  const { start, end } = tomorrowWindow(17, 20); // 3 hours
  const slotsRes = await api(`/api/lots/${lot._id}/slots?start=${start}&end=${end}`);
  const freeSlot = slotsRes.data.slots.find((s) => s.isAvailable);

  await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${driverToken}` },
    body: {
      lotId: lot._id,
      slotId: freeSlot._id,
      vehicleNumber: 'KA01ST7777',
      startTime: start,
      endTime: end
    }
  });

  const afterStats = (
    await api('/api/admin/stats', { headers: { Authorization: `Bearer ${adminToken}` } })
  ).data.stats;

  assert.equal(afterStats.totalBookings, beforeStats.totalBookings + 1);
  assert.equal(afterStats.revenueToday, beforeStats.revenueToday + 3 * lot.pricePerHour);

  const page1 = await api('/api/bookings?page=1&limit=5', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(page1.status, 200);
  assert.equal(page1.data.bookings.length, 5);
  assert.ok(page1.data.pages >= 3);
});

test('[ST-08] JSON snapshot export and restore preserves collection counts and password hashes', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smartpark-bak-'));
  try {
    const [users, lots, slots, bookings] = await Promise.all([
      User.find().select('+password').lean(),
      ParkingLot.find().lean(),
      Slot.find().lean(),
      Booking.find().lean()
    ]);

    fs.writeFileSync(path.join(tmpDir, 'users.json'), JSON.stringify(users));
    fs.writeFileSync(path.join(tmpDir, 'lots.json'), JSON.stringify(lots));
    fs.writeFileSync(path.join(tmpDir, 'slots.json'), JSON.stringify(slots));
    fs.writeFileSync(path.join(tmpDir, 'bookings.json'), JSON.stringify(bookings));

    await Promise.all([
      User.deleteMany({}),
      ParkingLot.deleteMany({}),
      Slot.deleteMany({}),
      Booking.deleteMany({})
    ]);

    await User.insertMany(JSON.parse(fs.readFileSync(path.join(tmpDir, 'users.json'), 'utf8')));
    await ParkingLot.insertMany(JSON.parse(fs.readFileSync(path.join(tmpDir, 'lots.json'), 'utf8')));
    await Slot.insertMany(JSON.parse(fs.readFileSync(path.join(tmpDir, 'slots.json'), 'utf8')));
    await Booking.insertMany(JSON.parse(fs.readFileSync(path.join(tmpDir, 'bookings.json'), 'utf8')));

    assert.equal(await User.countDocuments(), users.length);
    assert.equal(await ParkingLot.countDocuments(), lots.length);
    assert.equal(await Slot.countDocuments(), slots.length);
    assert.equal(await Booking.countDocuments(), bookings.length);

    const loginCheck = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'user@smartpark.com', password: 'User@123' }
    });
    assert.equal(loginCheck.status, 200);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
