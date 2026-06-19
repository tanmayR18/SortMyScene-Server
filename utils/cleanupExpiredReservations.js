const Seat = require("../models/Seat");
const Reservation = require("../models/Reservation");

const releaseExpiredReservations = async () => {
  try {
    const expiredReservations = await Reservation.find({
      expiresAt: { $lt: new Date() },
    });

    if (expiredReservations.length === 0) return;

    for (const reservation of expiredReservations) {
      await Seat.updateMany(
        {
          eventId: reservation.eventId,
          seatNumber: { $in: reservation.seatNumbers },
        },
        { status: "available" }
      );

      await Reservation.deleteOne({ _id: reservation._id });
    }

  } catch (error) {
    console.error("Error releasing expired reservations:", error);
  }
};

module.exports = releaseExpiredReservations;