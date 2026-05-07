const { stringify } = require("csv-stringify/sync");
const Event = require("../models/Event");
const RSVP = require("../models/RSVP");
const { notifyPromotionFromWaitlist, notifyRsvpCreated } = require("./notificationController");
const { sendSuccess, sendError } = require("../utils/response");

const rsvpEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event || event.isCancelled || event.approvalStatus !== "approved") {
      return sendError(res, 404, "Event is unavailable", "NOT_FOUND");
    }

    const existing = await RSVP.findOne({ event: event._id, user: req.user._id });
    if (existing && existing.status !== "cancelled") {
      return sendError(res, 409, "You already RSVP'd for this event", "CONFLICT");
    }

    const confirmedCount = await RSVP.countDocuments({ event: event._id, status: "confirmed" });
    let status = "confirmed";
    let waitlistPosition = null;

    if (confirmedCount >= event.capacity) {
      if (!event.waitlistEnabled) {
        return sendError(res, 400, "Event is full and waitlist is disabled", "EVENT_FULL");
      }
      status = "waitlisted";
      const waitlistCount = await RSVP.countDocuments({ event: event._id, status: "waitlisted" });
      waitlistPosition = waitlistCount + 1;
    }

    const rsvp = existing
      ? await RSVP.findByIdAndUpdate(
          existing._id,
          { status, waitlistPosition },
          { new: true, runValidators: true }
        )
      : await RSVP.create({
          event: event._id,
          user: req.user._id,
          status,
          waitlistPosition
        });

    await notifyRsvpCreated(req.user._id, event, status, waitlistPosition);
    const message =
      status === "waitlisted"
        ? `RSVP waitlisted. You are #${waitlistPosition} on the waitlist`
        : "RSVP confirmed";
    return sendSuccess(res, 201, { data: rsvp }, message);
  } catch (error) {
    return sendError(res, 400, error.message, "RSVP_CREATE_ERROR");
  }
};

const cancelRSVP = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");

    const rsvp = await RSVP.findOne({ event: event._id, user: req.user._id });
    if (!rsvp || rsvp.status === "cancelled") {
      return sendError(res, 404, "RSVP not found", "NOT_FOUND");
    }

    const wasConfirmed = rsvp.status === "confirmed";
    rsvp.status = "cancelled";
    rsvp.waitlistPosition = null;
    await rsvp.save();

    if (wasConfirmed) {
      const promoteCandidate = await RSVP.findOne({
        event: event._id,
        status: "waitlisted"
      }).sort({ createdAt: 1 });

      if (promoteCandidate) {
        promoteCandidate.status = "confirmed";
        promoteCandidate.waitlistPosition = null;
        await promoteCandidate.save();
        await notifyPromotionFromWaitlist(promoteCandidate.user, event);

        // Reorder remaining waitlist positions.
        const waitlisted = await RSVP.find({
          event: event._id,
          status: "waitlisted"
        }).sort({ createdAt: 1 });
        for (let i = 0; i < waitlisted.length; i += 1) {
          waitlisted[i].waitlistPosition = i + 1;
          await waitlisted[i].save();
        }
      }
    }

    return sendSuccess(res, 200, {}, "RSVP cancelled successfully");
  } catch (error) {
    return sendError(res, 400, error.message, "RSVP_CANCEL_ERROR");
  }
};

const getMyRSVPs = async (req, res) => {
  try {
    const rsvps = await RSVP.find({
      user: req.user._id,
      status: { $ne: "cancelled" }
    })
      .sort({ createdAt: -1 })
      .populate("event");

    return sendSuccess(res, 200, { data: rsvps }, "My RSVPs fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "MY_RSVPS_ERROR");
  }
};

const getEventAttendees = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");

    if (String(event.organizer) !== String(req.user._id) && req.user.role !== "admin") {
      return sendError(res, 403, "Only organizer/admin can view attendees", "FORBIDDEN");
    }

    const attendees = await RSVP.find({
      event: event._id,
      status: { $in: ["confirmed", "waitlisted"] }
    })
      .sort({ status: 1, waitlistPosition: 1, createdAt: 1 })
      .populate("user", "firstName lastName email studentId department");

    if (req.query.export === "csv") {
      const rows = attendees.map((r) => ({
        firstName: r.user.firstName,
        lastName: r.user.lastName,
        email: r.user.email,
        studentId: r.user.studentId,
        department: r.user.department,
        status: r.status,
        waitlistPosition: r.waitlistPosition || ""
      }));
      const csv = stringify(rows, { header: true });
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="attendees-${event._id}.csv"`);
      return res.send(csv);
    }

    return sendSuccess(res, 200, { data: attendees }, "Attendees fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "ATTENDEES_ERROR");
  }
};

const updateRsvpStatus = async (req, res) => {
  try {
    const { rsvpId } = req.params;
    const { status } = req.body;
    if (!["confirmed", "waitlisted", "cancelled"].includes(status)) {
      return sendError(res, 422, "Invalid RSVP status", "VALIDATION_ERROR");
    }

    const rsvp = await RSVP.findById(rsvpId).populate("event");
    if (!rsvp) return sendError(res, 404, "RSVP not found", "NOT_FOUND");
    const event = rsvp.event;
    if (!event) return sendError(res, 404, "Event not found", "NOT_FOUND");

    const wasConfirmed = rsvp.status === "confirmed";
    rsvp.status = status;
    rsvp.waitlistPosition = status === "waitlisted" ? rsvp.waitlistPosition : null;
    await rsvp.save();

    if (wasConfirmed && status !== "confirmed") {
      const promoteCandidate = await RSVP.findOne({ event: event._id, status: "waitlisted" }).sort({
        createdAt: 1
      });
      if (promoteCandidate) {
        promoteCandidate.status = "confirmed";
        promoteCandidate.waitlistPosition = null;
        await promoteCandidate.save();
        await notifyPromotionFromWaitlist(promoteCandidate.user, event);
      }
    }

    return sendSuccess(res, 200, { data: rsvp }, "RSVP status updated");
  } catch (error) {
    return sendError(res, 400, error.message, "RSVP_UPDATE_ERROR");
  }
};

module.exports = { rsvpEvent, cancelRSVP, getMyRSVPs, getEventAttendees, updateRsvpStatus };
