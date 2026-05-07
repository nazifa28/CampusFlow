const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    description: {
      type: String,
      required: true,
      maxlength: 3000
    },
    category: {
      type: String,
      required: true,
      enum: ["seminar", "workshop", "cultural", "sports", "tech", "social"]
    },
    tags: [{ type: String, trim: true }],
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    locationName: {
      type: String,
      required: true,
      trim: true
    },
    locationDetails: {
      type: String,
      default: ""
    },
    campusMapUrl: {
      type: String,
      default: ""
    },
    bannerImage: {
      type: String,
      default: ""
    },
    capacity: {
      type: Number,
      required: true,
      min: 1
    },
    waitlistEnabled: {
      type: Boolean,
      default: true
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    approvalNote: {
      type: String,
      default: ""
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    recurringType: {
      type: String,
      enum: ["none", "weekly", "biweekly", "monthly"],
      default: "none"
    },
    isCancelled: {
      type: Boolean,
      default: false
    },
    cancelledAt: {
      type: Date,
      default: null
    },
    reminderSent24h: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

eventSchema.index({ title: "text", description: "text", tags: "text" });
eventSchema.index({ category: 1, startDate: 1, approvalStatus: 1 });

eventSchema.virtual("rsvpCount", {
  ref: "RSVP",
  localField: "_id",
  foreignField: "event",
  count: true,
  match: { status: "confirmed" }
});

eventSchema.virtual("waitlistCount", {
  ref: "RSVP",
  localField: "_id",
  foreignField: "event",
  count: true,
  match: { status: "waitlisted" }
});

module.exports = mongoose.model("Event", eventSchema);
