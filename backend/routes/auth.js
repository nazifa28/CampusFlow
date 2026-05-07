const express = require("express");
const {
  register,
  login,
  forgotPassword,
  resetPassword,
  getMe
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post("/register", validate("register"), register);
router.post("/login", validate("login"), login);
router.post("/forgot-password", validate("forgotPassword"), forgotPassword);
router.post("/reset-password/:token", validate("resetPassword"), resetPassword);
router.get("/me", protect, getMe);

module.exports = router;
