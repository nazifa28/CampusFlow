const Event = require("../models/Event");
const RSVP = require("../models/RSVP");
const { notifyEventCancelled, notifyEventUpdate } = require("./notificationController");
const { sendSuccess, sendError } = require("../utils/response");

const getAdminDashboard = async (req, res) => {
  try {
    const [totalEvents, totalRsvps, pendingApproval, pendingEvents, allEvents, rsvpByCategory] =
      await Promise.all([
        Event.countDocuments({}),
        RSVP.countDocuments({ status: "confirmed" }),
        Event.countDocuments({ approvalStatus: "pending" }),
        Event.find({ approvalStatus: "pending" }).sort({ createdAt: -1 }).populate("organizer"),
        Event.find({}).sort({ createdAt: -1 }).populate("organizer"),
        RSVP.aggregate([
          { $match: { status: "confirmed" } },
          { $lookup: { from: "events", localField: "event", foreignField: "_id", as: "eventDoc" } },
          { $unwind: "$eventDoc" },
          { $group: { _id: "$eventDoc.category", count: { $sum: 1 } } },
          { $project: { category: "$_id", count: 1, _id: 0 } },
          { $sort: { count: -1 } }
        ])
      ]);

    return sendSuccess(
      res,
      200,
      {
        data: {
          stats: { totalEvents, totalRsvps, pendingApproval },
          pendingEvents,
          allEvents,
          charts: { rsvpByCategory }
        }
      },
      "Admin dashboard fetched"
    );
  } catch (error) {
    return sendError(res, 400, error.message, "ADMIN_DASHBOARD_ERROR");
  }
};

const createEvent = async (req, res) => {
  try {
    const email = String(req.user?.email || "").toLowerCase();
    const isNazifaAdmin = email === "nazifa.tahsin@g.bracu.ac.bd";
    const isOrganizerWithBracuMail = req.user?.role === "organizer" && email.endsWith("@bracu.org");
    if (!isNazifaAdmin && !isOrganizerWithBracuMail) {
      return sendError(
        res,
        403,
        "Only organizers with @bracu.org email or admin nazifa.tahsin@g.bracu.ac.bd can create events",
        "FORBIDDEN"
      );
    }

    const normalizedTags = Array.isArray(req.body.tags)
      ? req.body.tags
      : String(req.body.tags || "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean);
    // Store as a stable relative URL for the frontend to consume.
    const bannerImagePath = req.file ? `/uploads/${req.file.filename}` : "";
    const event = await Event.create({
      ...req.body,
      tags: normalizedTags,
      bannerImage: bannerImagePath,
      organizer: req.user._id,
      approvalStatus: isNazifaAdmin ? "approved" : "pending"
    });

    return res.status(201).json({
      success: true,
      message: isNazifaAdmin ? "Event published" : "Event submitted for approval",
      data: event
    });
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_CREATE_ERROR");
  }
};

const getEvents = async (req, res) => {
  try {
    const { keyword, category, date, fromDate, toDate } = req.query;
    const query = { approvalStatus: "approved", isCancelled: false };

    if (keyword) query.$text = { $search: keyword };
    if (category && category !== "All categories") query.category = category;

    const requestedDate = date || fromDate;
    if (requestedDate) {
      const start = new Date(requestedDate);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(requestedDate);
      end.setUTCHours(23, 59, 59, 999);
      query.startDate = { $gte: start, $lte: end };
    } else if (toDate) {
      query.startDate = { $lte: new Date(toDate) };
    }

    const events = await Event.find(query).sort({ startDate: 1 }).populate("organizer");
    const ids = events.map((event) => event._id);
    const counts = await RSVP.aggregate([
      { $match: { event: { $in: ids }, status: { $in: ["confirmed", "waitlisted"] } } },
      { $group: { _id: { event: "$event", status: "$status" }, count: { $sum: 1 } } }
    ]);
    const countMap = {};
    counts.forEach((row) => {
      const key = String(row._id.event);
      if (!countMap[key]) countMap[key] = { confirmed: 0, waitlisted: 0 };
      countMap[key][row._id.status] = row.count;
    });

    const data = events.map((event) => {
      const key = String(event._id);
      return {
        ...event.toObject(),
        confirmedCount: countMap[key]?.confirmed || 0,
        waitlistCount: countMap[key]?.waitlisted || 0
      };
    });

    return sendSuccess(res, 200, { data }, "Events fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_LIST_ERROR");
  }
};

const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer");
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    const [confirmedCount, waitlistCount] = await Promise.all([
      RSVP.countDocuments({ event: req.params.id, status: "confirmed" }),
      RSVP.countDocuments({ event: req.params.id, status: "waitlisted" })
    ]);
    return sendSuccess(
      res,
      200,
      { data: { ...event.toObject(), confirmedCount, waitlistCount } },
      "Event fetched"
    );
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_GET_ERROR");
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    if (String(event.organizer) !== String(req.user._id) && req.user.role !== "admin") {
      return sendError(res, 403, "Only organizer/admin can update this event", "FORBIDDEN");
    }

    if (typeof req.body.tags !== "undefined") {
      req.body.tags = Array.isArray(req.body.tags)
        ? req.body.tags
        : String(req.body.tags)
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean);
    }
    if (req.file) req.body.bannerImage = `/uploads/${req.file.filename}`;
    Object.assign(event, req.body);
    if (req.user.role !== "admin") event.approvalStatus = "pending";
    await event.save();

    await notifyEventUpdate(event, "The event details were updated. Please review latest information.");
    return sendSuccess(res, 200, { data: event }, "Event updated");
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_UPDATE_ERROR");
  }
};

const cancelEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    if (String(event.organizer) !== String(req.user._id) && req.user.role !== "admin") {
      return sendError(res, 403, "Only organizer/admin can cancel this event", "FORBIDDEN");
    }
    event.isCancelled = true;
    event.cancelledAt = new Date();
    await event.save();
    await notifyEventCancelled(event);
    return sendSuccess(res, 200, { data: event }, "Event cancelled");
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_CANCEL_ERROR");
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    if (String(event.organizer) !== String(req.user._id) && req.user.role !== "admin") {
      return sendError(res, 403, "Only organizer/admin can delete this event", "FORBIDDEN");
    }

    await notifyEventCancelled(event);
    await RSVP.deleteMany({ event: event._id });
    await Event.findByIdAndDelete(event._id);
    return sendSuccess(res, 200, {}, "Event deleted successfully");
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_DELETE_ERROR");
  }
};

const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
    const stats = {
      totalEvents: events.length,
      approvedEvents: events.filter((event) => event.approvalStatus === "approved").length,
      pendingEvents: events.filter((event) => event.approvalStatus === "pending").length
    };
    return sendSuccess(res, 200, { data: events, stats }, "Organizer events fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "MY_EVENTS_ERROR");
  }
};

const getTrendingEvents = async (_req, res) => {
  try {
    const events = await Event.find({ approvalStatus: "approved", isCancelled: false })
      .sort({ startDate: 1 })
      .populate("organizer");
    const ids = events.map((event) => event._id);
    const counts = await RSVP.aggregate([
      { $match: { event: { $in: ids }, status: "confirmed" } },
      { $group: { _id: "$event", count: { $sum: 1 } } }
    ]);
    const map = new Map(counts.map((row) => [String(row._id), row.count]));
    const data = events
      .map((event) => ({ ...event.toObject(), confirmedCount: map.get(String(event._id)) || 0 }))
      .sort((a, b) => b.confirmedCount - a.confirmedCount);
    return sendSuccess(res, 200, { data }, "Trending events fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "TRENDING_EVENTS_ERROR");
  }
};

const approveEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: "approved", approvedBy: req.user._id, approvalNote: req.body.note || "" },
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
      { approvalStatus: "rejected", approvedBy: req.user._id, approvalNote: req.body.note || "Rejected by admin" },
      { new: true }
    );
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    return sendSuccess(res, 200, { data: event }, "Event rejected");
  } catch (error) {
    return sendError(res, 400, error.message, "EVENT_REJECT_ERROR");
  }
};

module.exports = {
  getAdminDashboard,
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  cancelEvent,
  deleteEvent,
  getMyEvents,
  getTrendingEvents,
  approveEvent,
  rejectEvent
};