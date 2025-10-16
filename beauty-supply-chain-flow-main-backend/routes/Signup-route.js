const express = require("express");
const router = express.Router();
const { signup } = require("../controllers/signupController");

// Route: POST /api/v1/signup
router.post("/", signup);

module.exports = router;
