/**
 * Input Validation Middleware
 * Validates room data before processing
 */

/**
 * Validate room data
 * @param {object} data - Room data to validate
 * @returns {object} - { valid: boolean, errors: array }
 */
const validateRoom = (data) => {
  const errors = [];

  // Validate title
  if (!data.title || typeof data.title !== 'string' || data.title.trim().length < 3) {
    errors.push('Title must be at least 3 characters long');
  }

  // Validate price
  if (!data.price || isNaN(data.price) || data.price <= 0) {
    errors.push('Price must be a positive number');
  }

  // Validate location
  if (!data.location || typeof data.location !== 'string' || data.location.trim().length < 3) {
    errors.push('Location must be at least 3 characters long');
  }

  // Validate phone number (basic validation)
  if (!data.phone || typeof data.phone !== 'string' || data.phone.trim().length < 10) {
    errors.push('Phone number must be at least 10 characters long');
  }

  // Validate description
  if (!data.description || typeof data.description !== 'string' || data.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters long');
  }

  // Validate image URL
  if (!data.image || typeof data.image !== 'string' || !isValidUrl(data.image)) {
    errors.push('Please provide a valid image URL');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
};

/**
 * Basic URL validation
 * @param {string} url - URL to validate
 * @returns {boolean}
 */
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

module.exports = {
  validateRoom,
  isValidUrl
};
