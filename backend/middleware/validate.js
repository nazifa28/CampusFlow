const { sendError } = require("../utils/response");

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ""));

const validators = {
  objectIdParam: (_body, params) => {
    const errors = [];
    const value = params.eventId || params.id;
    if (!value) errors.push("resource id is required");
    if (value && !/^[a-f\d]{24}$/i.test(String(value))) errors.push("invalid resource id");
    return errors;
  },
  register: (body) => {
    const errors = [];
    ["firstName", "lastName", "email", "password", "studentId", "department"].forEach((field) => {
      if (!body[field]) errors.push(`${field} is required`);
    });
    if (body.email && !isEmail(body.email)) errors.push("email is invalid");
    if (body.password && String(body.password).length < 6) errors.push("password must be at least 6 characters");
    if (body.role && !["student", "organizer", "faculty"].includes(body.role)) {
      errors.push("role must be one of: student, organizer, faculty");
    }
    return errors;
  },
  login: (body) => {
    const errors = [];
    if (!body.email) errors.push("email is required");
    if (!body.password) errors.push("password is required");
    return errors;
  },
  forgotPassword: (body) => {
    const errors = [];
    if (!body.email) errors.push("email is required");
    if (body.email && !isEmail(body.email)) errors.push("email is invalid");
    return errors;
  },
  resetPassword: (body, params) => {
    const errors = [];
    if (!params.token) errors.push("token is required");
    if (!body.password) errors.push("password is required");
    if (body.password && String(body.password).length < 6) errors.push("password must be at least 6 characters");
    return errors;
  },
  createEvent: (body) => {
    const errors = [];
    ["title", "description", "category", "startDate", "endDate", "locationName", "capacity"].forEach((field) => {
      if (!body[field]) errors.push(`${field} is required`);
    });
    if (body.capacity && Number(body.capacity) < 1) errors.push("capacity must be greater than 0");
    return errors;
  },
  profileUpdate: (body) => {
    const errors = [];
    if (body.bio && String(body.bio).length > 500) errors.push("bio must be 500 characters or less");
    if (body.email && !isEmail(body.email)) errors.push("email is invalid");
    return errors;
  },
  changePassword: (body) => {
    const errors = [];
    if (!body.currentPassword) errors.push("currentPassword is required");
    if (!body.newPassword) errors.push("newPassword is required");
    if (body.newPassword && String(body.newPassword).length < 6) {
      errors.push("newPassword must be at least 6 characters");
    }
    return errors;
  },
  feedback: (body) => {
    const errors = [];
    const rating = Number(body.rating);
    if (!body.rating) errors.push("rating is required");
    if (body.rating && (Number.isNaN(rating) || rating < 1 || rating > 5)) {
      errors.push("rating must be between 1 and 5");
    }
    return errors;
  }
};

const validate = (validatorName) => (req, res, next) => {
  const validator = validators[validatorName];
  if (!validator) return next();
  const errors = validator(req.body || {}, req.params || {}, req.query || {});
  if (errors.length) {
    return sendError(res, 422, "Validation failed", "VALIDATION_ERROR", errors);
  }
  return next();
};

module.exports = validate;
