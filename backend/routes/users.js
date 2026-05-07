const express = require("express");
const { getProfile, updateProfile, changePassword, getRsvpHistory } = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const upload = require("../middleware/upload");

const router = express.Router();

router.use(protect);
router.get("/profile", getProfile);
router.put("/profile", upload.single("avatar"), validate("profileUpdate"), updateProfile);
router.put("/password", validate("changePassword"), changePassword);
router.get("/rsvp-history", getRsvpHistory);

module.exports = router;
