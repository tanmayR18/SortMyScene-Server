const express = require("express");
const { reserveSeats, cancelReservation  } = require("../controllers/Reserve");
const { isAuthenticated } = require("../middleware/auth");

const router = express.Router();

router.post("/", isAuthenticated, reserveSeats);
router.delete("/:id",isAuthenticated,  cancelReservation);

module.exports = router;