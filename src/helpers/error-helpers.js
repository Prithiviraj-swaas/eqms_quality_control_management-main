import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import numbers from '../constants/number-constants.js';
const {
  HTTP_STATUS: { METHOD_NOT_ALLOWED },
  ERROR_MESSAGES: { UNSUPPORTED_HTTP_METHOD },
} = commonConstants;

const setErrorObj = (
  statusCode,
  errMessage,
  errorCode = null,
  errorDetails = null,
  description = null
) => {
  /**
   * Function Name: setErrorObj
   * Params: statusCode, errMessage, errorDetails and errorCode
   * Description: This function creates a custom error object with
   *              a specified error message and code.
   * Author: Esakkiraja
   * Created: 22-11-2024
    * Classification: Confidential
   */
  const errorObj = {
    status: statusCode,
    message: errMessage
  };
  if (errorDetails) {
    errorObj.errors = errorDetails;
  }
  if (errorCode) {
    errorObj.errorCode = errorCode;
  }
  if (description) {
    errorObj.description = description;
  }
  return errorObj;
};

const handleRequestError = (req, res) => {
  /**
   * Function Name: handleRequestError
   * Params: res
   * Description: This function is used to handle API request errors.
   * Author: Esakkiraja
   * Created: 22-11-2024
    * Classification: Confidential
   */
  try {
    const errorMessage = apiResponse.createMessageString(
      req,
      UNSUPPORTED_HTTP_METHOD,
    );
    const response = apiResponse.errorResponse(
      METHOD_NOT_ALLOWED,
      errorMessage,
    );
    res.status(METHOD_NOT_ALLOWED).send(response);
  } catch (err) {
    const error = err;
    throw error;
  }
};

const validateResult = async (result, statusCode, errorMessage) => {
  if (!result || Object.keys(result).length === numbers.ZERO) {
    throw setErrorObj(statusCode, errorMessage);
  }
};

export default { setErrorObj, handleRequestError, validateResult };
