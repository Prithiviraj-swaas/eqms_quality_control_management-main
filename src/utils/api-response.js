/*Classification: Confidential */
import commonConstants from '../constants/common-constants.js';
import numbers from '../constants/number-constants.js';
import dateTimeConversion from './date-time-format.js';
import logger from '../loggers/common-loggers.js';
const {
  RESPONSE_STATUS: { ERROR, SUCCESS, PARTIAL_SUCCESS },
  ERROR_MESSAGES: { SEND_RESPONSE_ERROR },
  MESSAGE_CONFIG: { APPLICATION_NAME, MODULE, PROCESS },
  ERROR_MESSAGES: { COMMON_RESPONSE, DATABASE_ERROR },
  MESSAGE_CONFIG: { JOIN_SEPARATOR, SPACE_REGEX, SPACE_REPLACEMENT },
  HTTP_STATUS: { PARTIAL_SUCCESS: PARTIAL_SUCCESS_CODE },
  DATATYPES: { STRING },
  PRISMA
} = commonConstants;
const { ONE, THREE, ZERO } = numbers;
const validateRequestUrl = (data) => {
  /**
   * Function Name: validateRequest
   * Params: data
   * Description: This function validates the request url.
   * Author: Esakkiraja
   * Created: 11-12-2024
   */
  if (!Array.isArray(data) || data.length < THREE) {
    return COMMON_RESPONSE;
  }
  const newData = data?.map((item) => item?.toLowerCase());
  const [appName, module, process] = newData;
  if (
    !APPLICATION_NAME.includes(appName) ||
    !MODULE.includes(module) ||
    !PROCESS.includes(process)
  ) {
    return COMMON_RESPONSE;
  }

  return [appName, module, process];
};
const createMessageString = (req, message) => {
  /**
   * Function Name: createMessageString
   * Params: req, message
   * Description: This function creates a message string based on the request and the message
   * Author: Esakkiraja
   * Created: 03-02-2025
   */
  const { appName, module, requestProcess } = req;
  let prefixData = [appName, module, requestProcess];
  prefixData = validateRequestUrl(prefixData);
  return [...prefixData, message]
    .map((key) => key?.toLowerCase()?.replace(SPACE_REGEX, SPACE_REPLACEMENT))
    .join(JOIN_SEPARATOR);
};

const successResponse = (
  code,
  message,
  data = [],
  rowsAffected = null,
  metaInfo = null
) => {
  /**
   * Function Name: successResponse
   * Params: code, message, data and rowsAffected
   * Description: This function creates a common response structure for all success API responses,
   *              including a status code and a message field.
   * Author: Esakkiraja
   * Created: 03-02-2025
   */
  let response = {};
  try {
    response = {
      code,
      status: code === PARTIAL_SUCCESS_CODE ? PARTIAL_SUCCESS : SUCCESS,
      message,
      response_timestamp: dateTimeConversion.dateTimeConversion(),
      description: message ? formatDescriptionString(message) : message
    };

    if (data) {
      response.data = data;
    }
    if (rowsAffected !== null) {
      response.rowsAffected = rowsAffected;
    }
    if (metaInfo !== null) {
      response.meta_info = metaInfo;
    }
    return response;
  } catch (error) {
    logger.error(SEND_RESPONSE_ERROR, error);
    return response;
  }
};

function removeTrailingSlashes(str) {
  let end = str.length;
  while (end > ZERO && str[end - ONE] === '/') end--;
  return str.slice(ZERO, end);
}

function trimSlashes(str) {
  let start = ZERO,
    end = str.length;
  while (start < end && str[start] === '/') start++;
  while (end > start && str[end - ONE] === '/') end--;
  return str.slice(start, end);
}

function removeTrailingDashUnderscore(str) {
  let end = str.length;
  while (end > 0 && (str[end - 1] === '-' || str[end - 1] === '_')) end--;
  return str.slice(0, end);
}

const formatDescriptionString = (str) => {
  /**
   * Function Name: formatDescriptionString
   * Params: code, message, data and rowsAffected
   * Description: This function creates a valid description message.
   * Author: Aravind Sekar
   * Created: 16-07-2025
   */
  if (!str || typeof str !== 'string') return str;
  // Remove first segment (up to first hyphen)
  let formatted = str;
  const firstHyphenIdx = formatted.indexOf('_');
  if (firstHyphenIdx !== -ONE) {
    formatted = formatted.substring(firstHyphenIdx + ONE);
  } else {
    // If no hyphen, remove first word (up to first underscore)
    const firstUnderscoreIdx = formatted.indexOf('_');
    if (firstUnderscoreIdx !== -ONE) {
      formatted = formatted.substring(firstUnderscoreIdx + ONE);
    }
  }
  // Remove trailing dashes/underscores
  formatted = removeTrailingDashUnderscore(formatted);
  // Replace underscores and hyphens with spaces
  formatted = formatted.replace(/[_-]+/g, ' ');
  // Capitalize each word
  formatted = formatted.replace(/\b\w/g, (char) => char.toUpperCase());
  return formatted.trim();
};
const getValidErrorDescription = (description, errors) => {
  /**
   * Function Name: getValidErrorDescription
   * Params: code, message, data and rowsAffected
   * Description: This function creates a valid error description message.
   * Author: Aravind Sekar
   * Created: 16-07-2025
   */
  let finalDescription = description
    ? formatDescriptionString(description)
    : description;
  if (
    errors &&
    ((errors.code &&
      typeof errors.code === STRING &&
      errors.code.startsWith('P')) ||
      errors.name?.includes(PRISMA))
  ) {
    finalDescription = DATABASE_ERROR;
  }
  return finalDescription;
};

const errorResponse = (
  code,
  message,
  errors = null,
  errorCode = null,
  description = null
) => {
  /**
   * Function Name: errorResponse
   * Params: code, message and errors
   * Description: This function creates a common response structure for all error API responses,
   *              including a status code and a message field.
   * Author: Venkata surya
   * Created: 16-09-2024
   * Classification: Confidential
   */
  let response = {};
  try {
    response = {
      code,
      status: ERROR,
      message,
      description: getValidErrorDescription(description, errors),
      error_code: errorCode,
      response_timestamp: dateTimeConversion.dateTimeConversion()
    };
    if (errors) {
      response.errors = errors?.errorCode;
    }
    return response;
  } catch (error) {
    logger.error(SEND_RESPONSE_ERROR, error);
    return response;
  }
};

/**
 * Joins URL parts into a single path, avoiding duplicate slashes.
 * @param  {...string} parts
 * @returns {string}
 */
export function urlJoin(...parts) {
  try {
    return parts
      .map((part, i) =>
        i === ZERO ? removeTrailingSlashes(part) : trimSlashes(part)
      )
      .filter(Boolean)
      .join('/');
  } catch (error) {
    logger.error(`urlJoin failed: ${error.message}`);
    throw error;
  }
}
export default { successResponse, errorResponse, createMessageString };
