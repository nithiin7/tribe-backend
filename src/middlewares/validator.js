const { validationResult } = require('express-validator');

/**
 * Validate request against provided rules
 * @param {Object} validationRules - validationRules object
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next middleware function
 * @returns {Array} - Validation errors
 */
const validate = async (validations, req, res, next) => {
  for (const field in validations) {
    for (const validator of validations[field].validators) {
      const result = await validator.run(req);
      if (result.errors.length) break;
    }
  }

  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: errors.array(),
  });
};

module.exports = { validate };
