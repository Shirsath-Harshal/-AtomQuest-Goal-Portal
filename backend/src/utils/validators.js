/**
 * Input Validators — shared validation helpers
 */

/**
 * Validate email format
 */
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());

/**
 * Validate password strength (min 8 chars)
 */
const isValidPassword = (password) => typeof password === 'string' && password.length >= 8;

/**
 * Validate weightage value (integer, 10–100)
 */
const isValidWeightage = (val) => {
  const n = parseInt(val);
  return !isNaN(n) && n >= 10 && n <= 100;
};

/**
 * Validate UoM type
 */
const VALID_UOM_TYPES = ['NUMERIC', 'PERCENTAGE', 'TIMELINE', 'ZERO_BASED'];
const isValidUomType = (type) => VALID_UOM_TYPES.includes(type);

/**
 * Validate UoM direction
 */
const VALID_UOM_DIRECTIONS = ['MIN', 'MAX', 'TIMELINE', 'ZERO'];
const isValidUomDirection = (dir) => VALID_UOM_DIRECTIONS.includes(dir);

/**
 * Validate quarter value
 */
const VALID_QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const isValidQuarter = (q) => VALID_QUARTERS.includes(q);

/**
 * Sanitize a string (trim + strip HTML)
 */
const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/<[^>]*>/g, '');
};

/**
 * Generic required field check on req.body
 * Returns array of missing field names
 */
const requireFields = (body, fields) => {
  return fields.filter((f) => body[f] === undefined || body[f] === null || body[f] === '');
};

module.exports = {
  isValidEmail,
  isValidPassword,
  isValidWeightage,
  isValidUomType,
  isValidUomDirection,
  isValidQuarter,
  sanitizeString,
  requireFields,
  VALID_UOM_TYPES,
  VALID_UOM_DIRECTIONS,
  VALID_QUARTERS,
};
