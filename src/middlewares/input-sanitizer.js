import xss from 'xss';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import logger from '../loggers/common-loggers.js';
const sanitizeInputMiddleware = (req, res, next) => {
  const { HTTP_STATUS, ERROR_MESSAGES } = commonConstants;
  const { BAD_REQUEST } = HTTP_STATUS;
  const { INVALID_INPUT } = ERROR_MESSAGES;
  /**
   * Function Name: sanitizeInputMiddleware
   * Params: req, res and next
   * Description: The function sanitizes all incoming parameters in the request
   *              to prevent XSS attacks
   * Author: Esakkiraja
   * Created: 17-09-2024
    * Classification: Confidential
   */
  try {
    for (const key in req.query) {
      // sanitize query data
      req.query[key] = xss(req.query[key]);
    }

    for (const key in req.params) {
      // sanitize params data
      req.params[key] = xss(req.params[key]);
    }

    if (req.body) {
      for (const key in req.body) {
        // sanitize body data
        if (Array.isArray(req.body[key])) {
          sanitizeArrayOfObjects(req.body[key]);
        } else if (typeof req.body[key] === 'object') {
          sanitizeObjectProperties(req.body[key]);
        } else {
          req.body[key] = xss(req.body[key]);
        }
      }
    }

    next();
  } catch (error) {
    logger.error(`Received Bad request :: ${error}`);
    const response = apiResponse.errorResponse(BAD_REQUEST, INVALID_INPUT);
    res.status(BAD_REQUEST).send(response);
  }
};
function sanitizeArrayOfObjects(array) {
  return array.map(obj => {
    const sanitizedObj = {};
    Object.keys(obj).forEach(key => {
      sanitizedObj[key] = xss(obj[key]); // Sanitize each property
    });
    return sanitizedObj;
  });
}

function sanitizeObjectProperties(obj) {
  Object.keys(obj).forEach(key => {
    if(Array.isArray(obj[key])) {
      obj[key] = sanitizeArrayOfObjects(obj[key]);
    } else if (typeof obj[key] === 'object') {
      sanitizeObjectProperties(obj[key]); // Recursively sanitize nested objects
    }
    else {
      obj[key] = xss(obj[key]); // Sanitize the property
    }
  });
}

export default sanitizeInputMiddleware;

