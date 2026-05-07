const nodemailer = require("nodemailer");
const Event = require("../models/Event");
const RSVP = require("../models/RSVP");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { sendSuccess, sendError } = require("../utils/response");

const smtpHost = process.env.SMTP_HOST || process.env.EMAIL_HOST;
const smtpPort = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 587);
const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
const smtpSecure = String(process.env.SMTP_SECURE || process.env.EMAIL_SECURE) === "true";
const smtpFrom = process.env.SMTP_FROM || process.env.EMAIL_FROM || "no-reply@campusflow.local";
const hasSmtpConfig = Boolean(smtpHost && smtpUser && smtpPass);

const transporter = hasSmtpConfig
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: { user: smtpUser, pass: smtpPass }
    })
  : null;

const sendMail = async ({ to, subject, html }) => {
  if (!to) return;
  if (!transporter) {
    console.log("[MAIL_FALLBACK]", JSON.stringify({ to, subject, html }));
    return;
  }
  await transporter.sendMail({ from: smtpFrom, to, subject, html });
};

const createInAppNotifications = async (items) => {
  const payload = (items || []).filter((item) => item?.user && item?.title && item?.message);
  if (!payload.length) return;
  await Notification.insertMany(payload);
};

const sendEventReminders = async () => {
  const now = new Date();
  const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const next25h = new Date(now.getTime() + 25 * 60 * 60 * 1000);

  const events = await Event.find({
    isCancelled: false,
    approvalStatus: "approved",
    reminderSent24h: false,
    startDate: { $gte: next24h, $lt: next25h }
  });

  for (const event of events) {
    const confirmedRSVPs = await RSVP.find({
      event: event._id,
      status: "confirmed"
    }).populate("user", "email firstName");

    for (const rsvp of confirmedRSVPs) {
      await sendMail({
        to: rsvp.user.email,
        subject: `Reminder: ${event.title} starts in 24 hours`,
        html: `<p>Hi ${rsvp.user.firstName},</p><p>Your event <b>${event.title}</b> starts on ${new Date(
          event.startDate
        ).toLocaleString()} at ${event.locationName}.</p>`
      });
    }
    await createInAppNotifications(
      confirmedRSVPs.map((rsvp) => ({
        user: rsvp.user._id,
        type: "reminder",
        title: `Reminder: ${event.title}`,
        message: `Starts in 24 hours at ${event.locationName}`,
        event: event._id
      }))
    );

    event.reminderSent24h = true;
    await event.save();
  }
};

const notifyEventUpdate = async (event, message) => {
  const attendees = await RSVP.find({ event: event._id, status: { $in: ["confirmed", "waitlisted"] } }).populate(
    "user",
    "email firstName"
  );
  for (const attendee of attendees) {
    await sendMail({
      to: attendee.user.email,
      subject: `Update: ${event.title}`,
      html: `<p>Hi ${attendee.user.firstName},</p><p>${message}</p>`
    });
  }
  await createInAppNotifications(
    attendees.map((attendee) => ({
      user: attendee.user._id,
      type: "event_update",
      title: `Event updated: ${event.title}`,
      message,
      event: event._id
    }))
  );
};

const notifyEventCancelled = async (event) => {
  const attendees = await RSVP.find({
    event: event._id,
    status: { $in: ["confirmed", "waitlisted"] }
  }).populate("user", "email firstName");

  for (const attendee of attendees) {
    await sendMail({
      to: attendee.user.email,
      subject: `Cancelled: ${event.title}`,
      html: `<p>Hi ${attendee.user.firstName},</p><p>We are sorry. The event <b>${event.title}</b> has been cancelled.</p>`
    });
  }
  await createInAppNotifications(
    attendees.map((attendee) => ({
      user: attendee.user._id,
      type: "event_cancelled",
      title: `Event cancelled: ${event.title}`,
      message: "An event you joined has been cancelled.",
      event: event._id
    }))
  );
};

const notifyPromotionFromWaitlist = async (userId, event) => {
  const user = await User.findById(userId);
  if (!user) return;
  await sendMail({
    to: user.email,
    subject: `You're in! ${event.title}`,
    html: `<p>Hi ${user.firstName},</p><p>You have been moved from the waitlist to confirmed for <b>${event.title}</b>.</p>`
  });
  await createInAppNotifications([
    {
      user: user._id,
      type: "waitlist_promotion",
      title: `You're confirmed: ${event.title}`,
      message: "You were promoted from the waitlist.",
      event: event._id
    }
  ]);
};

const notifyRsvpCreated = async (userId, event, status, waitlistPosition = null) => {
  const user = await User.findById(userId);
  if (!user) return;
  const statusLine =
    status === "waitlisted"
      ? `You are currently waitlisted (#${waitlistPosition}). We will notify you if a seat opens.`
      : "Your RSVP is confirmed.";
  await sendMail({
    to: user.email,
    subject: `CampusFlow RSVP update: ${event.title}`,
    html: `<p>Hi ${user.firstName},</p><p>${statusLine}</p><p>Event: <b>${event.title}</b><br/>When: ${new Date(
      event.startDate
    ).toLocaleString()}<br/>Venue: ${event.locationName}</p>`
  });
  await createInAppNotifications([
    {
      user: user._id,
      type: "rsvp",
      title: `RSVP update: ${event.title}`,
      message: statusLine,
      event: event._id
    }
  ]);
};

const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate("event", "title startDate");
    const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
    return sendSuccess(res, 200, { data: notifications, unreadCount }, "Notifications fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "NOTIFICATIONS_FETCH_ERROR");
  }
};

const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    return sendSuccess(res, 200, {}, "Notifications marked as read");
  } catch (error) {
    return sendError(res, 400, error.message, "NOTIFICATIONS_UPDATE_ERROR");
  }
};

module.exports = {
  sendMail,
  sendEventReminders,
  notifyEventUpdate,
  notifyEventCancelled,
  notifyPromotionFromWaitlist,
  notifyRsvpCreated,
  getMyNotifications,
  markAllNotificationsRead
};
