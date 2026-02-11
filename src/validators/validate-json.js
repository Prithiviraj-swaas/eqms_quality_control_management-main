/** @confidential */

/**
 * @confidential
 * @description Validates whether the provided string can be parsed as JSON safely.
 * @param {string} str Input string to validate.
 * @returns {boolean} Returns true if the string is valid JSON, otherwise false.
 * @author Venkata Surya
 * @created 20-11-2025
 */
function isValidJson(str) {
  try {
    JSON.parse(str);
    return true;
  } catch (error) {
    const err = error;
    throw err;
  }
}

export default isValidJson;