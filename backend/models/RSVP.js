const mongoose = require("mongoose");

const rsvpSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["confirmed", "waitlisted", "cancelled"],
      default: "confirmed"
    },
    waitlistPosition: {
      type: Number,
      default: null
    }
  },
  { timestamps: true }
);

rsvpSchema.index({ event: 1, user: 1 }, { unique: true });
rsvpSchema.index({ event: 1, status: 1, createdAt: 1 });

module.exports = mongoose.model("RSVP", rsvpSchema);
