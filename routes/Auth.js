const express = require("express");
// const { enquiry, joinTeam } = require("../controllers/Email");
const { signup, login } = require("../controllers/Auth");


const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);

module.exports = router;