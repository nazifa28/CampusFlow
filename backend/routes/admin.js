const express = require("express");
const router = express.Router();
const eventController = require("../controllers/eventController"); // Import the one we just fixed
const { protect, authorize } = require("../middleware/auth");

router.use(protect, authorize("admin"));

// Map the routes to the controller functions we just created
router.get("/dashboard", eventController.getAdminDashboard); 
router.patch("/events/:id/approve", eventController.approveEvent);
router.patch("/events/:id/reject", eventController.rejectEvent);

module.exports = router;