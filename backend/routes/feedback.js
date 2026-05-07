const express = require("express");
const { submitFeedback, getEventFeedback } = require("../controllers/feedbackController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.get("/:eventId", validate("objectIdParam"), getEventFeedback);
router.post("/:eventId", protect, validate("objectIdParam"), validate("feedback"), submitFeedback);

module.exports = router;
