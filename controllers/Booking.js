
const mongoose = require("mongoose");
const Reservation = require("../models/Reservation");
const Seat = require("../models/Seat");
const Booking = require("../models/Booking");


exports.confirmBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { reservationId } = req.body;
    const userId = req.user.userId;

    if (!reservationId) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "reservationId is required",
      });
    }

    const reservation = await Reservation.findById(reservationId).session(session);

    if (!reservation) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Reservation not found. It may have already expired or been confirmed.",
      });
    }

    // Ownership check — a user should only be able to confirm their own reservation.
    if (reservation.userId.toString() !== userId) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: "You are not authorized to confirm this reservation",
      });
    }

    // Explicit expiry check — do NOT rely on the TTL index having already
    // deleted this document. The TTL sweep runs on its own ~60s cycle,
    // so a reservation can be logically expired while the document
    // still physically exists. This check is the real source of truth.
    if (reservation.expiresAt < new Date()) {
      // Reservation expired — release the seats back to available and
      // clean up, since the TTL sweep hasn't gotten to it yet.
      await Seat.updateMany(
        { eventId: reservation.eventId, seatNumber: { $in: reservation.seatNumbers } },
        { status: "available" },
        { session }
      );
      await Reservation.deleteOne({ _id: reservation._id }, { session });

      await session.commitTransaction();

      return res.status(410).json({
        success: false,
        message: "Reservation has expired. Please select your seats again.",
      });
    }

    // Mark all reserved seats as booked
    await Seat.updateMany(
      { eventId: reservation.eventId, seatNumber: { $in: reservation.seatNumbers } },
      { status: "booked" },
      { session }
    );

    // Create the permanent Booking record
    const booking = await Booking.create(
      [
        {
          userId: reservation.userId,
          eventId: reservation.eventId,
          seatNumbers: reservation.seatNumbers,
        },
      ],
      { session }
    );

    // Reservation has served its purpose — delete it
    await Reservation.deleteOne({ _id: reservation._id }, { session });

    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "Booking confirmed successfully",
      booking: booking[0],
    });
  } catch (error) {
    await session.abortTransaction();
    console.error("Confirm booking error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while confirming the booking",
    });
  } finally {
    session.endSession();
  }
};


exports.getMyBookings = async (req, res) => {
  try {
    const userId = req.user.userId;

    const bookings = await Booking.find({ userId }).sort({ bookedAt: -1 });

    return res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    console.error("Get my bookings error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching your bookings",
    });
  }
};