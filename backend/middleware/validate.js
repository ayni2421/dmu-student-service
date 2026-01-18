import { validationResult } from "express-validator";

export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map(({ msg, param, value, location }) => ({
      message: msg,
      field: param,
      location,
      value: typeof value === 'object' ? JSON.stringify(value) : value,
    }));

    // Create a user-friendly summary
    const fieldErrors = errorDetails.map(e => `${e.field}: ${e.message}`).join('; ');

    console.error("Validation errors:", errorDetails);

    return res.status(400).json({
      message: `Validation failed: ${fieldErrors}`,
      errors: errorDetails,
    });
  }

  next();
};

