const express = require("express");
const bodyParser = require("body-parser");
const app = express();
require("dotenv").config();
const multer = require("multer");
const storage = multer.memoryStorage(); // Store files in memory
const upload = multer({ storage });
const cors = require("cors");
const port = process.env.PORT;
const database = require("./config/database");

// Middleware
app.use(bodyParser.json()); // to parse JSON request bodies

// routes

const authRoutes = require("./routes/Auth");
const bookingRoutes = require("./routes/Booking");
const eventRoutes = require("./routes/Event");
const reserveRoutes = require("./routes/Reserve");
const releaseExpiredReservations = require("./utils/cleanupExpiredReservations");

//database connect
database.connect();

// Cleanup utility to release expired reservations and change status of seats every 30 seconds
releaseExpiredReservations();

setInterval(releaseExpiredReservations, 30 * 1000);

app.use(
  cors({
    origin: "*",
    credentials: true,
  }),
);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/reserve", reserveRoutes);

app.listen(port, () => {
  console.log(` server listening on port ${port}`);
});
