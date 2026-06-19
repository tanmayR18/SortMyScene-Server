const Event = require("../models/Event");
const Seat = require("../models/Seat");

exports.createEvent = async (req, res) => {
  try {
    const { name, dateTime, venue, totalSeats, imageUrl  } = req.body;

    if (!name || !dateTime || !venue || !totalSeats) {
      return res.status(400).json({
        success: false,
        message: "name, dateTime, venue and totalSeats are all required",
      });
    }

    if (totalSeats <= 0) {
      return res.status(400).json({
        success: false,
        message: "totalSeats must be a positive number",
      });
    }

    const event = await Event.create({ name, dateTime, venue, totalSeats, imageUrl });

    // Bulk-create Seat documents for this event — seatNumber 1 through totalSeats.

    const seatDocs = [];
    for (let i = 1; i <= totalSeats; i++) {
      seatDocs.push({ eventId: event._id, seatNumber: i, status: "available" });
    }
    await Seat.insertMany(seatDocs);

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    console.error("Create event error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating the event",
    });
  }
};


exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ dateTime: 1 });

    return res.status(200).json({
      success: true,
      events,
    });
  } catch (error) {
    console.error("Get all events error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching events",
    });
  }
};


exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error("Get event by id error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching the event",
    });
  }
};


exports.getSeatsForEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    const seats = await Seat.find({ eventId: id }).sort({ seatNumber: 1 });

    return res.status(200).json({
      success: true,
      seats,
    });
  } catch (error) {
    console.error("Get seats for event error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching seats",
    });
  }
};
