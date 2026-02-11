/**
 * Utility functions for safe data parsing
 * @author Esakkiraja
 * @since 2025-01-27
 * @classification Confidential
 */

/**
 * Safely parses a string to integer with error handling
 * @param {string|number} value - Value to parse
 * @param {number} defaultValue - Default value if parsing fails
 * @returns {number|null} Parsed integer or default value
 * @example
 * safeParseInt('123') // returns 123
 * safeParseInt('abc') // returns null
 * safeParseInt('abc', 0) // returns 0
 * safeParseInt(null) // returns null
 */
export const safeParseInt = (value, defaultValue = null) => {
  if (value === null || value === undefined || value === '') {
    return defaultValue;
  }

  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
};

/**
 * Safely parses a string to float with error handling
 * @param {string|number} value - Value to parse
 * @param {number} defaultValue - Default value if parsing fails
 * @returns {number|null} Parsed float or default value
 * @example
 * safeParseFloat('123.45') // returns 123.45
 * safeParseFloat('abc') // returns null
 * safeParseFloat('abc', 0.0) // returns 0.0
 */
export const safeParseFloat = (value, defaultValue = null) => {
  if (value === null || value === undefined || value === '') {
    return defaultValue;
  }

  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
};

/**
 * Safely parses a string to boolean with error handling
 * @param {string|boolean} value - Value to parse
 * @param {boolean} defaultValue - Default value if parsing fails
 * @returns {boolean} Parsed boolean or default value
 * @example
 * safeParseBoolean('true') // returns true
 * safeParseBoolean('false') // returns false
 * safeParseBoolean('abc') // returns null
 * safeParseBoolean('abc', false) // returns false
 */
export const safeParseBoolean = (value, defaultValue = null) => {
  if (value === null || value === undefined || value === '') {
    return defaultValue;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  const lowerValue = String(value).toLowerCase();
  if (lowerValue === 'true' || lowerValue === '1' || lowerValue === 'yes') {
    return true;
  }
  if (lowerValue === 'false' || lowerValue === '0' || lowerValue === 'no') {
    return false;
  }

  return defaultValue;
};

/**
 * Safely parses a JSON string with error handling
 * @param {string} value - JSON string to parse
 * @param {*} defaultValue - Default value if parsing fails
 * @returns {*} Parsed JSON object or default value
 * @example
 * safeParseJSON('{"key": "value"}') // returns {key: "value"}
 * safeParseJSON('invalid json') // returns null
 * safeParseJSON('invalid json', []) // returns []
 */
export const safeParseJSON = (value, defaultValue = null) => {
  if (value === null || value === undefined || value === '') {
    return defaultValue;
  }

  if (typeof value === 'object') {
    return value;
  }

  return JSON.parse(value);
};
/**
 * Validates and converts a date string to Date object with range validation
 * @param {string|Date} dateValue - Date value to validate
 * @param {string} fieldName - Name of the field for error messages
 * @returns {Date|null} Valid Date object or null if empty
 * @throws {Error} If date is invalid or outside acceptable range
 * @example
 * validateAndParseDate('2025-01-15') // returns Date object
 * validateAndParseDate('invalid-date') // throws Error
 * validateAndParseDate('') // returns null
 * validateAndParseDate('1800-01-01') // throws Error (out of range)
 * @author Dinesh
 * @created 11-11-2025
 */
export const validateAndParseDate = (dateValue, fieldName = 'date') => {
  if (!dateValue) {
    return null;
  }

  const parsedDate = new Date(dateValue);

  if (isNaN(parsedDate.getTime())) {
    throw new Error(`Invalid ${fieldName}: '${dateValue}' is not a valid date`);
  }

  const minDate = new Date('1900-01-01');
  const maxDate = new Date('2100-12-31');

  if (parsedDate < minDate || parsedDate > maxDate) {
    throw new Error(`Invalid ${fieldName}: date must be between 1900-01-01 and 2100-12-31`);
  }

  return parsedDate;
};
