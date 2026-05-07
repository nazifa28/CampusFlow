const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendError } = require("../utils/response");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
      return sendError(res, 401, "Unauthorized: token missing", "UNAUTHORIZED");
    }

    if (!process.env.JWT_SECRET) {
      return sendError(res, 500, "Server auth is not configured", "AUTH_CONFIG_ERROR");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(res, 401, "Unauthorized: user not found", "UNAUTHORIZED");
    }

    req.user = user;
    return next();
  } catch (error) {
    return sendError(res, 401, "Unauthorized: invalid token", "UNAUTHORIZED");
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    // EMERGENCY BYPASS: If it's you, let you through no matter what
    if (req.user.email === 'nazifa.tahsin@g.bracu.ac.bd') {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Insufficient permissions for role: ${req.user.role}`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
