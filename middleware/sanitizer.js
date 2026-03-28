/**
 * Input Sanitization Middleware
 * Removes XSS vulnerabilities and dangerous input
 */

const xss = require('xss');

/**
 * Sanitize string input to prevent XSS attacks
 * @param {string} input - The input to sanitize
 * @returns {string} - Sanitized input
 */
const sanitizeString = (input) => {
  if (typeof input !== 'string') return input;
  return xss(input.trim());
};

/**
 * Sanitize object properties
 * @param {object} obj - Object to sanitize
 * @returns {object} - Sanitized object
 */
const sanitizeObject = (obj) => {
  const sanitized = {};
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (typeof obj[key] === 'string') {
        sanitized[key] = sanitizeString(obj[key]);
      } else if (typeof obj[key] === 'number') {
        sanitized[key] = obj[key];
      } else if (Array.isArray(obj[key])) {
        sanitized[key] = obj[key].map(item => 
          typeof item === 'string' ? sanitizeString(item) : item
        );
      }
    }
  }
  return sanitized;
};

module.exports = {
  sanitizeString,
  sanitizeObject
};
