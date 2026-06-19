const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    seatNumbers: {
      type: [Number],
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// TTL index: MongoDB's background task automatically deletes a Reservation
// document once expiresAt has passed. This is a cleanup convenience only —
// it runs on its own ~60s sweep cycle, so it is NOT what we rely on to reject
// expired bookings. The /api/bookings endpoint must independently re-check
// `expiresAt > Date.now()` itself before confirming, since this TTL deletion
// is not guaranteed to be instant.
// reservationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Reservation", reservationSchema);