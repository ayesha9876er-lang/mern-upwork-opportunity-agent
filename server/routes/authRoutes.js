
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");
router.get("/test", (req, res) => {
  res.send("Auth routes are working!");
});

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

module.exports = router;
