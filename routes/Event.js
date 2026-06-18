const express = require("express");
const { getAllEvents, getEventById, getSeatsForEvent, createEvent } = require("../controllers/Event");
const { isAuthenticated } = require("../middleware/auth");

const router = express.Router();

router.post("/", isAuthenticated, createEvent);
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.get("/:id/seats", getSeatsForEvent);

module.exports = router;