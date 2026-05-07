const express = require("express");
const {
  rsvpEvent,
  cancelRSVP,
  getMyRSVPs,
  getEventAttendees
} = require("../controllers/rsvpController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.use(protect);
router.post("/:eventId", validate("objectIdParam"), rsvpEvent);
router.delete("/:eventId", validate("objectIdParam"), cancelRSVP);
router.get("/my", getMyRSVPs);
router.get("/event/:eventId", validate("objectIdParam"), getEventAttendees);

module.exports = router;
