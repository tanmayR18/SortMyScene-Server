const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dateTime: {
      type: Date,
      required: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "https://media.istockphoto.com/id/1351480766/vector/megaphone-with-upcoming-events-speech-bubble-banner-loudspeaker-label-for-business-marketing.jpg?s=612x612&w=0&k=20&c=8_1G-x6_c99kZtbBjvy4wg4RhLpcU1ctGEcfgh1mPkY=",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Event", eventSchema);
