const express = require("express");
const { reserveSeats, cancelReservation  } = require("../controllers/Reserve");

const router = express.Router();

router.post("/", reserveSeats);
router.delete("/:id", cancelReservation);

module.exports = router;