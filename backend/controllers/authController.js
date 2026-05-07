const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendMail } = require("./notificationController");
const { sendSuccess, sendError } = require("../utils/response");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });

const sanitizeUser = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  studentId: user.studentId,
  role: user.role,
  department: user.department,
  bio: user.bio,
  avatar: user.avatar,
  createdAt: user.createdAt
});

const register = async (req, res) => {
  try {
    const { email, password, ...details } = req.body;
    
    // Checking if the user exists....

    
    const existingUser = await User.findOne({ email });
    if (existingUser) return sendError(res, 400, "User already exists", "AUTH_ERROR");

    
    let assignedRole = "student";
    if (email.endsWith("@bracu.org")) {
      assignedRole = "organizer";
    } else if (email === "nazifa.tahsin@g.bracu.ac.bd") {
      assignedRole = "admin";
    }

    // Create user with the assigned role
    const user = await User.create({
      email,
      password,
      ...details,
      role: assignedRole
    });

    const token = signToken(user._id);
    
    return sendSuccess(res, 201, { 
      token, 
      user: sanitizeUser(user) 
    }, "Registration successful");

  } catch (error) {
    return sendError(res, 400, error.message, "REGISTRATION_ERROR");
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user) return sendError(res, 401, "Invalid credentials", "AUTH_FAILED");

    const matched = await user.comparePassword(password);
    if (!matched) return sendError(res, 401, "Invalid credentials", "AUTH_FAILED");

    const token = signToken(user._id);
    return sendSuccess(res, 200, { token, user: sanitizeUser(user) }, "Login successful");
  } catch (error) {
    return sendError(res, 400, error.message, "LOGIN_ERROR");
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return sendError(res, 404, "Account not found", "ACCOUNT_NOT_FOUND");

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashed = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordToken = hashed;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await sendMail({
      to: user.email,
      subject: "CampusFlow password reset",
      html: `<p>Click <a href="${resetUrl}">here</a> to reset password.</p>`
    });

    return sendSuccess(res, 200, {}, "Reset link sent");
  } catch (error) {
    return sendError(res, 400, error.message, "FORGOT_PASSWORD_ERROR");
  }
};

const resetPassword = async (req, res) => {
  try {
    const token = req.params.token;
    const hashed = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) return sendError(res, 400, "Invalid/Expired token", "TOKEN_INVALID");

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return sendSuccess(res, 200, {}, "Password reset successful");
  } catch (error) {
    return sendError(res, 400, error.message, "RESET_PASSWORD_ERROR");
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return sendSuccess(res, 200, { user: sanitizeUser(user) }, "Current user fetched");
  } catch (error) {
    return sendError(res, 400, error.message);
  }
};

module.exports = { register, login, forgotPassword, resetPassword, getMe };