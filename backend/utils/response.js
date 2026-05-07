const sendSuccess = (res, statusCode, data = {}, message = "OK") =>
  res.status(statusCode).json({
    success: true,
    message,
    ...data
  });

const sendError = (res, statusCode, message, code = "REQUEST_ERROR", details = null) =>
  res.status(statusCode).json({
    success: false,
    message,
    error: {
      code,
      message,
      ...(details ? { details } : {})
    }
  });

module.exports = {
  sendSuccess,
  sendError
};
