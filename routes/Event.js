const express = require("express");
const { getAllEvents, getEventById, getSeatsForEvent, createEvent } = require("../controllers/Event");


const router = express.Router();

router.post("/", createEvent);
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.get("/:id/seats", getSeatsForEvent);

module.exports = router;