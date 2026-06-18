
const mongoose = require("mongoose");
const Seat = require("../models/Seat");
const Reservation = require("../models/Reservation");

const RESERVATION_DURATION_MS = 10 * 60 * 1000; // 10 minutes


exports.reserveSeats = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { eventId, seatNumbers } = req.body;
    const userId = req.user.userId;

    if (!eventId || !Array.isArray(seatNumbers) || seatNumbers.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "eventId and a non-empty seatNumbers array are required",
      });
    }

    const claimedSeats = [];

    for (const seatNumber of seatNumbers) {
      const seat = await Seat.findOneAndUpdate(
        { eventId, seatNumber, status: "available" },
        { status: "reserved" },
        { new: true, session }
      );

      if (!seat) {
        await session.abortTransaction();
        return res.status(409).json({
          success: false,
          message: `Seat ${seatNumber} is no longer available. Please reselect your seats.`,
          failedSeat: seatNumber,
        });
      }

      claimedSeats.push(seat);
    }

    const expiresAt = new Date(Date.now() + RESERVATION_DURATION_MS);

    const reservation = await Reservation.create(
      [
        {
          userId,
          eventId,
          seatNumbers,
          expiresAt,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "Seats reserved successfully",
      reservationId: reservation[0]._id,
      expiresAt,
      seatNumbers,
    });
  } catch (error) {
    await session.abortTransaction();
    console.error("Reserve seats error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while reserving seats",
    });
  } finally {
    session.endSession();
  }
};


exports.cancelReservation = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const reservation = await Reservation.findById(id).session(session);

    if (!reservation) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    if (reservation.userId.toString() !== userId) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this reservation",
      });
    }

    await Seat.updateMany(
      { eventId: reservation.eventId, seatNumber: { $in: reservation.seatNumbers } },
      { status: "available" },
      { session }
    );

    await Reservation.deleteOne({ _id: reservation._id }, { session });

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "Reservation cancelled, seats released",
    });
  } catch (error) {
    await session.abortTransaction();
    console.error("Cancel reservation error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while cancelling the reservation",
    });
  } finally {
    session.endSession();
  }
};