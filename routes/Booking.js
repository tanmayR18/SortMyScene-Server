const express = require("express");
const { confirmBooking, getMyBookings } = require("../controllers/Booking");

const router = express.Router();

router.get("/", getMyBookings);
router.post("/", confirmBooking);

module.exports = router;