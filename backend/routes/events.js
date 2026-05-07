const express = require("express");
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  cancelEvent,
  deleteEvent,
  getMyEvents,
  getTrendingEvents
} = require("../controllers/eventController");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");
const validate = require("../middleware/validate");

const router = express.Router();

router.get("/", getEvents);
router.get("/trending", getTrendingEvents);
router.get("/my", protect, getMyEvents);
router.get("/:id", getEvent); // Removed validate temporarily to ensure it doesn't block

// Create Event - Ensure upload happens BEFORE validation
router.post("/", 
  protect, 
  authorize("organizer", "faculty", "admin"), 
  upload.single("bannerImage"), 
  createEvent
);

router.put("/:id", protect, upload.single("bannerImage"), updateEvent);
router.patch("/:id/cancel", protect, cancelEvent);
router.delete("/:id", protect, deleteEvent);

module.exports = router;