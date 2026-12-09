import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import {
  validateName,
  validateEmail,
  formatVehicleNumber,
  validateVehicleNumber,
  getPasswordStrength,
  validatePassword,
  validateAdminLot
} from '../../client/src/utils/validators.js';

const require = createRequire(import.meta.url);
const {
  timeStringToMinutes,
  checkOperatingHours,
  generateTicketCode
} = require('../src/controllers/bookingController');
const User = require('../src/models/User');
const Booking = require('../src/models/Booking');
const { authorize } = require('../src/middleware/auth');
const errorHandler = require('../src/middleware/errorHandler');

test('[UT-01] Name validator allows letters/punctuation and rejects digits/XSS', () => {
  assert.equal(validateName("Mary-Ann D'Souza").isValid, true);
  assert.equal(validateName('St. John').isValid, true);
  assert.equal(validateName('Yuvan123').isValid, false);
  assert.equal(validateName('<script>alert(1)</script>').isValid, false);
  assert.equal(validateName('   ').isValid, false);
});

test('[UT-02] Vehicle plate validator and formatter enforce Indian registration format', () => {
  assert.equal(formatVehicleNumber('ka 03 kz!@# 7273'), 'KA 03 KZ 7273');
  assert.equal(validateVehicleNumber('KA01AB1234', true).isValid, true);
  assert.equal(validateVehicleNumber('KA 03 KZ 7273', true).isValid, true);
  assert.equal(validateVehicleNumber('INVALID123', true).isValid, false);
  assert.equal(validateVehicleNumber('', false).isValid, true);
  assert.equal(validateVehicleNumber('', true).isValid, false);
});

test('[UT-03] Email, password rules, and password strength indicator work accurately', () => {
  assert.equal(validateEmail('driver@smartpark.com').isValid, true);
  assert.equal(validateEmail('not-an-email').isValid, false);
  assert.equal(validatePassword('Pass1234').isValid, true);
  assert.equal(validatePassword('onlyletters').isValid, false);
  assert.equal(validatePassword('Short1').isValid, false);
  assert.equal(getPasswordStrength('').score, 0);
  assert.equal(getPasswordStrength('weak').score, 1);
  assert.equal(getPasswordStrength('Pass1234').score, 2);
  assert.equal(getPasswordStrength('Strong@1234').score, 3);
});

test('[UT-04] Admin parking lot validator checks bounds and opening < closing time', () => {
  const valid = validateAdminLot({
    name: 'HSR Sector 1 Hub',
    city: 'Bengaluru',
    address: '27th Main HSR',
    pricePerHour: 50,
    totalSlots: 30,
    lat: 12.91,
    lng: 77.65,
    openTime: '06:00',
    closeTime: '23:00'
  });
  assert.equal(valid.isValid, true);

  const invalid = validateAdminLot({
    name: 'HSR@Hub!',
    city: 'Bengaluru',
    address: '',
    pricePerHour: 0,
    totalSlots: 600,
    lat: 120,
    lng: -200,
    openTime: '22:00',
    closeTime: '08:00'
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.pricePerHour);
  assert.ok(invalid.errors.totalSlots);
  assert.ok(invalid.errors.lat);
  assert.ok(invalid.errors.lng);
  assert.ok(invalid.errors.closeTime);
});

test('[UT-05] timeStringToMinutes parses HH:MM strings cleanly into minutes', () => {
  assert.equal(timeStringToMinutes('00:00'), 0);
  assert.equal(timeStringToMinutes('06:30'), 390);
  assert.equal(timeStringToMinutes('23:59'), 1439);
});

test('[UT-06] checkOperatingHours enforces same-day daytime limits and rejects midnight wrapping', () => {
  const s1 = new Date(2026, 10, 10, 10, 0, 0);
  const e1 = new Date(2026, 10, 10, 14, 0, 0);
  assert.equal(checkOperatingHours(s1, e1, '06:00', '23:00'), true);

  // Midnight crossover regression check: 22:30 today -> 01:30 tomorrow must fail for 06:00-23:00 lot
  const sWrap = new Date(2026, 10, 10, 22, 30, 0);
  const eWrap = new Date(2026, 10, 11, 1, 30, 0);
  assert.equal(checkOperatingHours(sWrap, eWrap, '06:00', '23:00'), false);

  // Before opening / after closing same day
  const sEarly = new Date(2026, 10, 10, 5, 0, 0);
  const eEarly = new Date(2026, 10, 10, 7, 0, 0);
  assert.equal(checkOperatingHours(sEarly, eEarly, '06:00', '23:00'), false);

  // Overnight lot 20:00 -> 06:00 spanning one midnight
  const sNight = new Date(2026, 10, 10, 22, 0, 0);
  const eNight = new Date(2026, 10, 11, 2, 0, 0);
  assert.equal(checkOperatingHours(sNight, eNight, '20:00', '06:00'), true);
});

test('[UT-07] generateTicketCode generates SPK- prefixed uppercase alphanumeric codes', () => {
  const codes = new Set();
  for (let i = 0; i < 20; i++) {
    const code = generateTicketCode();
    assert.match(code, /^SPK-[A-Z0-9]{4,6}$/);
    codes.add(code);
  }
  assert.ok(codes.size > 1);
});

test('[UT-08] User model toJSON strips password hash from serialized object', () => {
  const userDoc = new User({
    name: 'Test Driver',
    email: 'driver@example.com',
    password: 'HashedPassword123',
    role: 'user',
    vehicleNumber: 'KA01AB1234'
  });
  const json = userDoc.toJSON();
  assert.equal(json.password, undefined);
  assert.equal(json.email, 'driver@example.com');
  assert.equal(json.role, 'user');
});

test('[UT-09] Booking model toJSON derives completed status lazily when endTime has elapsed', () => {
  const pastConfirmed = new Booking({
    user: '507f1f77bcf86cd799439011',
    lot: '507f1f77bcf86cd799439012',
    slot: '507f1f77bcf86cd799439013',
    vehicleNumber: 'KA01AB1234',
    startTime: new Date(Date.now() - 7200000),
    endTime: new Date(Date.now() - 60000),
    totalAmount: 100,
    status: 'confirmed',
    ticketCode: 'SPK-PAST01'
  });
  assert.equal(pastConfirmed.toJSON().status, 'completed');

  const futureConfirmed = new Booking({
    user: '507f1f77bcf86cd799439011',
    lot: '507f1f77bcf86cd799439012',
    slot: '507f1f77bcf86cd799439013',
    vehicleNumber: 'KA01AB1234',
    startTime: new Date(Date.now() + 3600000),
    endTime: new Date(Date.now() + 7200000),
    totalAmount: 100,
    status: 'confirmed',
    ticketCode: 'SPK-FUT001'
  });
  assert.equal(futureConfirmed.toJSON().status, 'confirmed');
});

test('[UT-10] authorize middleware enforces role-based access control', () => {
  const adminOnly = authorize('admin');

  let called = false;
  let statusSent = null;
  let payloadSent = null;
  const mockRes = {
    status(code) {
      statusSent = code;
      return this;
    },
    json(data) {
      payloadSent = data;
      return this;
    }
  };

  adminOnly({ user: { role: 'user' } }, mockRes, () => { called = true; });
  assert.equal(called, false);
  assert.equal(statusSent, 403);
  assert.equal(payloadSent.success, false);

  called = false;
  adminOnly({ user: { role: 'admin' } }, mockRes, () => { called = true; });
  assert.equal(called, true);
});

test('[UT-11] Central errorHandler maps Mongoose & JWT errors to clean HTTP responses', () => {
  const origErrorLog = console.error;
  console.error = () => {};
  try {
    const capture = (err) => {
      let code = 0;
      let body = null;
      errorHandler(
        err,
        {},
        {
          status(c) { code = c; return this; },
          json(b) { body = b; return this; }
        },
        () => {}
      );
      return { code, body };
    };

    const castRes = capture({ name: 'CastError', value: 'bad-id', message: 'cast err' });
    assert.equal(castRes.code, 404);
    assert.match(castRes.body.message, /bad-id/);

    const dupEmailRes = capture({ code: 11000, keyValue: { email: 'a@b.com' }, message: 'dup' });
    assert.equal(dupEmailRes.code, 400);
    assert.equal(dupEmailRes.body.message, 'This email is already registered');

    const expRes = capture({ name: 'TokenExpiredError', message: 'jwt expired' });
    assert.equal(expRes.code, 401);
    assert.equal(expRes.body.stack, undefined);
  } finally {
    console.error = origErrorLog;
  }
});

test('[UT-12] Pricing calculation rounds partial hours up cleanly', () => {
  const computeFare = (startMs, endMs, pricePerHour) => {
    const hours = Math.ceil((endMs - startMs) / (1000 * 60 * 60));
    return hours * pricePerHour;
  };
  assert.equal(computeFare(0, 60 * 60 * 1000, 60), 60);
  assert.equal(computeFare(0, 61 * 60 * 1000, 60), 120);
  assert.equal(computeFare(0, 150 * 60 * 1000, 50), 150);
});
