const Booking = require('../models/Booking');
const ParkingLot = require('../models/ParkingLot');
const Slot = require('../models/Slot');

// Convert HH:MM string to minutes since midnight
const timeStringToMinutes = (timeStr) => {
  const [hours, minutes] = (timeStr || '00:00').split(':').map(Number);
  return hours * 60 + (minutes || 0);
};

// Check if a booking window falls within lot operating hours
const checkOperatingHours = (start, end, openTime, closeTime) => {
  const openMin = timeStringToMinutes(openTime);
  const closeMin = timeStringToMinutes(closeTime);

  const startMin = start.getHours() * 60 + start.getMinutes();
  const endMin = end.getHours() * 60 + end.getMinutes();

  const sameCalendarDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  if (closeMin >= openMin) {
    // Daytime lot: must start and end on the same calendar day within open..close
    if (!sameCalendarDay) return false;
    return startMin >= openMin && endMin <= closeMin;
  } else {
    // Overnight lot (e.g. 18:00 - 06:00): allowed to span at most one midnight
    const dayDiff = Math.round(
      (new Date(end.getFullYear(), end.getMonth(), end.getDate()) -
        new Date(start.getFullYear(), start.getMonth(), start.getDate())) /
        (1000 * 60 * 60 * 24)
    );
    if (sameCalendarDay) {
      return (startMin >= openMin && endMin >= openMin) || (startMin <= closeMin && endMin <= closeMin);
    }
    return dayDiff === 1 && startMin >= openMin && endMin <= closeMin;
  }
};

// Generate a random unique ticket code
const generateTicketCode = () => {
  return 'SPK-' + Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Lazily synchronize expired confirmed bookings to completed status without background cron
const syncExpiredStatus = async (filter = {}) => {
  try {
    await Booking.updateMany(
      {
        ...filter,
        status: 'confirmed',
        endTime: { $lte: new Date() }
      },
      {
        $set: { status: 'completed' }
      }
    );
  } catch (err) {
    // Non-blocking background sync error
  }
};

// Create a new parking booking with validation rules and race-condition prevention
const createBooking = async (req, res, next) => {
  try {
    const { lotId, slotId, vehicleNumber, startTime, endTime } = req.body;

    if (!lotId || !slotId || !vehicleNumber || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide lotId, slotId, vehicleNumber, startTime, and endTime.'
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    // Rule 1: Start time must be in the future (allowing 1 min leeway for network transit)
    if (start.getTime() < now.getTime() - 60000) {
      return res.status(400).json({
        success: false,
        message: 'Booking start time must be in the future.'
      });
    }

    // Rule 2: End time must be strictly after start time
    if (end.getTime() <= start.getTime()) {
      return res.status(400).json({
        success: false,
        message: 'Booking end time must be after start time.'
      });
    }

    // Rule 3: Maximum 12 hours booking duration
    const durationMs = end.getTime() - start.getTime();
    const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));
    if (durationHours > 12) {
      return res.status(400).json({
        success: false,
        message: 'Maximum allowed booking duration is 12 hours.'
      });
    }

    // Verify ParkingLot exists
    const lot = await ParkingLot.findById(lotId);
    if (!lot) {
      return res.status(404).json({
        success: false,
        message: 'Parking lot not found.'
      });
    }

    // Rule 4: Booking must fall within parking lot operating hours
    const withinHours = checkOperatingHours(start, end, lot.openTime, lot.closeTime);
    if (!withinHours) {
      return res.status(400).json({
        success: false,
        message: `Booking must be within lot operating hours (${lot.openTime} - ${lot.closeTime}).`
      });
    }

    // Verify Slot exists and belongs to this lot
    const slot = await Slot.findById(slotId);
    if (!slot || slot.lot.toString() !== lotId) {
      return res.status(404).json({
        success: false,
        message: 'Parking slot not found in this lot.'
      });
    }

    if (slot.status === 'maintenance') {
      return res.status(400).json({
        success: false,
        message: 'Selected slot is currently undergoing maintenance.'
      });
    }

    // Rule 5: Atomic distributed lock on Slot to prevent TOCTOU race conditions across concurrent requests
    let lockAcquired = false;
    const lockId = new Date(Date.now() + 5000);
    for (let attempt = 0; attempt < 25; attempt++) {
      const attemptNow = new Date();
      const lockedSlot = await Slot.findOneAndUpdate(
        {
          _id: slotId,
          status: 'available',
          $or: [
            { lockExpiresAt: null },
            { lockExpiresAt: { $lte: attemptNow } },
            { lockExpiresAt: { $exists: false } }
          ]
        },
        { $set: { lockExpiresAt: lockId } },
        { new: true }
      );
      if (lockedSlot) {
        lockAcquired = true;
        break;
      }
      await new Promise((r) => setTimeout(r, 25));
    }

    if (!lockAcquired) {
      return res.status(409).json({
        success: false,
        message: 'That spot was just taken, please pick another.'
      });
    }

    let booking;
    try {
      // Concurrency check under atomic lock: block overlapping confirmed bookings on same slot
      const overlapping = await Booking.findOne({
        slot: slotId,
        status: 'confirmed',
        startTime: { $lt: end },
        endTime: { $gt: start }
      });

      if (overlapping) {
        return res.status(409).json({
          success: false,
          message: 'That spot was just taken, please pick another.'
        });
      }

      // Rule 6: Calculate total amount = hours (rounded up) * pricePerHour
      const totalAmount = durationHours * lot.pricePerHour;

      booking = await Booking.create({
        user: req.user._id,
        lot: lot._id,
        slot: slot._id,
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        startTime: start,
        endTime: end,
        totalAmount,
        status: 'confirmed',
        ticketCode: generateTicketCode()
      });
    } catch (createErr) {
      if (createErr && createErr.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'That spot was just taken, please pick another.'
        });
      }
      throw createErr;
    } finally {
      await Slot.updateOne({ _id: slotId, lockExpiresAt: lockId }, { $set: { lockExpiresAt: null } }).catch(() => {});
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('lot', 'name address city pricePerHour')
      .populate('slot', 'slotNumber type')
      .populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully!',
      booking: populatedBooking
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve all bookings belonging to the currently authenticated user
const getMyBookings = async (req, res, next) => {
  try {
    // Lazily sync expired bookings
    await syncExpiredStatus({ user: req.user._id });

    const bookings = await Booking.find({ user: req.user._id })
      .populate('lot', 'name address city imageUrl pricePerHour')
      .populate('slot', 'slotNumber type')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

// Cancel an existing booking before its start time (owner or admin only)
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    // Verify ownership or admin privileges
    const isOwner = booking.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking.'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking has already been cancelled.'
      });
    }

    if (booking.status === 'completed' || new Date() >= new Date(booking.endTime)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking.'
      });
    }

    // Booking can only be cancelled before it starts
    const now = new Date();
    if (now >= new Date(booking.startTime)) {
      return res.status(400).json({
        success: false,
        message: 'Bookings cannot be cancelled once they have started or passed.'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve all bookings across the platform (Admin only)
const getAllBookings = async (req, res, next) => {
  try {
    await syncExpiredStatus();

    const { status, lotId, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (lotId) filter.lot = lotId;

    const skip = (Number(page) - 1) * Number(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('user', 'name email vehicleNumber')
        .populate('lot', 'name city')
        .populate('slot', 'slotNumber type')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Booking.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  timeStringToMinutes,
  checkOperatingHours,
  generateTicketCode
};
