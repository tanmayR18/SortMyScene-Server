const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    seatNumber: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["available", "reserved", "booked"],
      default: "available",
    },
  },
  { timestamps: true }
);

// Compound unique index — prevents two Seat documents from ever existing
// for the same (eventId, seatNumber) pair, even if a bug tries to create one.
// This is a data-integrity safety net, separate from the findOneAndUpdate
// logic that prevents the booking race condition.
seatSchema.index({ eventId: 1, seatNumber: 1 }, { unique: true });

module.exports = mongoose.model("Seat", seatSchema);