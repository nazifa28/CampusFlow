const User = require("../models/User");
const RSVP = require("../models/RSVP");
const { sendSuccess, sendError } = require("../utils/response");

const sanitizeUser = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  studentId: user.studentId,
  role: user.role,
  department: user.department,
  bio: user.bio,
  avatar: user.avatar
});

const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  return sendSuccess(res, 200, { user: sanitizeUser(user) }, "Profile fetched");
};

const updateProfile = async (req, res) => {
  try {
    const allowed = ["firstName", "lastName", "email", "department", "bio"];
    const updates = {};
    allowed.forEach((key) => {
      if (typeof req.body[key] !== "undefined") updates[key] = req.body[key];
    });

    if (typeof updates.email !== "undefined") {
      const normalizedEmail = String(updates.email).toLowerCase().trim();
      const existing = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id }
      });
      if (existing) return sendError(res, 409, "Email is already in use", "EMAIL_CONFLICT");
      updates.email = normalizedEmail;
    }

    if (req.file) {
      updates.avatar = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    });
    return sendSuccess(res, 200, { user: sanitizeUser(user) }, "Profile updated");
  } catch (error) {
    return sendError(res, 400, error.message, "PROFILE_UPDATE_ERROR");
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return sendError(res, 400, "Current password is incorrect", "AUTH_FAILED");

    user.password = newPassword;
    await user.save();
    return sendSuccess(res, 200, {}, "Password changed successfully");
  } catch (error) {
    return sendError(res, 400, error.message, "PASSWORD_CHANGE_ERROR");
  }
};

const getRsvpHistory = async (req, res) => {
  try {
    const history = await RSVP.find({
      user: req.user._id,
      status: { $in: ["confirmed", "waitlisted", "cancelled"] }
    })
      .sort({ createdAt: -1 })
      .populate("event");
    return sendSuccess(res, 200, { data: history }, "RSVP history fetched");
  } catch (error) {
    return sendError(res, 400, error.message, "RSVP_HISTORY_ERROR");
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getRsvpHistory
};
