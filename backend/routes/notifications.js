const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getMyNotifications,
  markAllNotificationsRead
} = require("../controllers/notificationController");

const router = express.Router();

router.use(protect);
router.get("/my", getMyNotifications);
router.patch("/read-all", markAllNotificationsRead);

module.exports = router;
