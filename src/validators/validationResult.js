function createValidationResult() {
  const errors = [];

  return {
    add(field, message, code = 'invalid') {
      errors.push({ field, message, code });
    },
    toJSON() {
      const fieldErrors = {};

      for (const error of errors) {
        if (!fieldErrors[error.field]) {
          fieldErrors[error.field] = [];
        }

        fieldErrors[error.field].push(error.message);
      }

      return {
        isValid: errors.length === 0,
        errors,
        fieldErrors
      };
    }
  };
}

module.exports = { createValidationResult };
