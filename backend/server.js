const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cron = require("node-cron");
const { sendEventReminders } = require("./controllers/notificationController");
const { sendError } = require("./utils/response");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- CRITICAL IMAGE FIX ---
// Use path.resolve to ensure the path is absolute and reachable
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// API Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/events", require("./routes/events"));
app.use("/api/rsvp", require("./routes/rsvp"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/users", require("./routes/users"));
app.use("/api/feedback", require("./routes/feedback"));
app.use("/api/notifications", require("./routes/notifications"));

app.use((req, res) => sendError(res, 404, `Route not found: ${req.originalUrl}`, "NOT_FOUND"));

app.use((err, _req, res, _next) => {
  return sendError(res, 500, err.message || "Server error", "INTERNAL_SERVER_ERROR");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");

    cron.schedule("0 * * * *", async () => {
      try {
        await sendEventReminders();
      } catch (error) {
        console.error("Reminder cron error:", error.message);
      }
    });

    app.listen(PORT, () => {
      console.log(`CampusFlow backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();