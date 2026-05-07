const mongoose = require("mongoose");
const Event = require("../models/Event");
const RSVP = require("../models/RSVP");
const Feedback = require("../models/Feedback");
const User = require("../models/User");
const { sendSuccess, sendError } = require("../utils/response");

const getDashboard = async (_req, res) => {
  try {
    const [
      totalEvents,
      totalRSVPs,
      pendingApproval,
      feedbackStats,
      rsvpsByCategory,
      pendingEvents,
      allEvents
    ] =
      await Promise.all([
        Event.countDocuments(),
        RSVP.countDocuments({ status: "confirmed" }),
        Event.countDocuments({ approvalStatus: "pending" }),
        Feedback.aggregate([{ $group: { _id: null, avgRating: { $avg: "$rating" } } }]),
        RSVP.aggregate([
          { $match: { status: "confirmed" } },
          {
            $lookup: {
              from: "events",
              localField: "event",
              foreignField: "_id",
              as: "eventDoc"
            }
          },
          { $unwind: "$eventDoc" },
          { $group: { _id: "$eventDoc.category", count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ]),
        Event.find({ approvalStatus: "pending" })
          .sort({ createdAt: -1 })
          .populate("organizer", "firstName lastName email"),
        Event.find()
          .sort({ createdAt: -1 })
          .populate("organizer", "firstName lastName email")
      ]);

    const categoryData = rsvpsByCategory.map((row) => ({
      category: row._id,
      count: row.count
    }));

    return sendSuccess(
      res,
      200,
      {
        stats: {
          totalEvents,
          totalRSVPs,
          totalRsvps: totalRSVPs,
          pendingApproval,
          avgRating: Number((feedbackStats[0]?.avgRating || 0).toFixed(2))
        },
        charts: {
          rsvpsByCategory: categoryData,
          rsvpByCategory: categoryData
        },
        pendingEvents,
        allEvents
      },
      "Dashboard fetched"
    );
  } catch (error) {
    return sendError(res, 400, error.message, "ADMIN_DASHBOARD_ERROR");
  }
};

const getPendingEvents = async (_req, res) => {
  try {
    const events = await Event.find({ approvalStatus: "pending" })
      .sort({ createdAt: -1 })
      .populate("organizer", "firstName lastName email role department");
    return sendSuccess(res, 200, { data: events }, "Pending events fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "PENDING_EVENTS_ERROR");
  }
};

const approveEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: "approved",
        approvedBy: req.user._id,
        approvalNote: req.body.note || ""
      },
      { new: true }
    );
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    return sendSuccess(res, 200, { data: event }, "Event approved");
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_APPROVE_ERROR");
  }
};

const rejectEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: "rejected",
        approvedBy: req.user._id,
        approvalNote: req.body.note || "Rejected by admin"
      },
      { new: true }
    );
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    return sendSuccess(res, 200, { data: event }, "Event rejected");
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_REJECT_ERROR");
  }
};

const getAllUsers = async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return sendSuccess(res, 200, { data: users }, "Users fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "USERS_FETCH_ERROR");
  }
};

module.exports = {
  getDashboard,
  getPendingEvents,
  approveEvent,
  rejectEvent,
  getAllUsers
};
