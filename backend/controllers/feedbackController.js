const mongoose = require("mongoose");
const Event = require("../models/Event");
const RSVP = require("../models/RSVP");
const Feedback = require("../models/Feedback");
const { sendSuccess, sendError } = require("../utils/response");

const submitFeedback = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { rating, comment } = req.body;

    const event = await Event.findById(eventId);
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");
    if (new Date(event.endDate) > new Date()) {
      return sendError(res, 400, "Feedback is available only after event ends", "INVALID_STATE");
    }

    const attended = await RSVP.findOne({
      event: eventId,
      user: req.user._id,
      status: "confirmed"
    });
    if (!attended) return sendError(res, 403, "Only attendees can submit feedback", "FORBIDDEN");

    const feedback = await Feedback.findOneAndUpdate(
      { event: eventId, user: req.user._id },
      { rating, comment },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return sendSuccess(res, 201, { data: feedback }, "Feedback submitted");
  } catch (error) {
    return sendError(res, 400, error.message, "FEEDBACK_SUBMIT_ERROR");
  }
};

const getEventFeedback = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const feedback = await Feedback.find({ event: req.params.eventId })
      .sort({ createdAt: -1 })
      .populate("user", "firstName lastName avatar department");

    const stats = await Feedback.aggregate([
      { $match: { event: new mongoose.Types.ObjectId(eventId) } },
      { $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]);

    return sendSuccess(
      res,
      200,
      { data: feedback, stats: stats[0] || { avgRating: 0, count: 0 } },
      "Event feedback fetched"
    );
  } catch (error) {
    return sendError(res, 400, error.message, "FEEDBACK_FETCH_ERROR");
  }
};

module.exports = { submitFeedback, getEventFeedback };
