const express = require("express");
const { confirmBooking, getMyBookings } = require("../controllers/Booking");
const { isAuthenticated } = require("../middleware/auth");

const router = express.Router();

router.get("/", isAuthenticated,  getMyBookings);
router.post("/", isAuthenticated, confirmBooking);

module.exports = router;