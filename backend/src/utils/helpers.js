/**
 * General-purpose helper utilities
 */

/**
 * Build a standard success response object
 */
const success = (data, message = 'OK') => ({ success: true, message, data });

/**
 * Build a standard error response object
 */
const failure = (message, errors = null) => ({
  success: false,
  message,
  ...(errors && { errors }),
});

/**
 * Paginate an array (for simple in-memory pagination)
 */
const paginate = (arr, page = 1, limit = 20) => {
  const start = (page - 1) * limit;
  const data = arr.slice(start, start + limit);
  return { data, total: arr.length, page, limit, pages: Math.ceil(arr.length / limit) };
};

/**
 * Parse optional integer query param safely
 */
const parseIntParam = (val, fallback = null) => {
  const n = parseInt(val);
  return isNaN(n) ? fallback : n;
};

/**
 * Generate a slug from a string
 */
const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Format a date to readable string
 */
const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

/**
 * Deep clone an object (safe JSON round-trip)
 */
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

/**
 * Capitalize first letter of each word
 */
const titleCase = (str) =>
  String(str)
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

module.exports = {
  success,
  failure,
  paginate,
  parseIntParam,
  slugify,
  formatDate,
  deepClone,
  titleCase,
};
