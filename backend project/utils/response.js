export const successResponse = (res, message, data = null) =>
  res.json({ success: true, message, data });

export const errorResponse = (res, statusCode, message) =>
  res.status(statusCode).json({ success: false, message });
