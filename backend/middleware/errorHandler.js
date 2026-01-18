export const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
};

export const errorHandler = (err, req, res, next) => {
  console.error("Unhandled error:", err);
  const status = err.status || 500;
  
  // In production, don't expose internal error details
  const isProduction = process.env.NODE_ENV === "production";
  const message = isProduction && status === 500
    ? "Internal Server Error"
    : err.message || "Internal Server Error";

  const response = {
    message,
  };

  // Only include stack trace in development
  if (!isProduction && err.stack) {
    response.stack = err.stack;
  }

  res.status(status).json(response);
};

