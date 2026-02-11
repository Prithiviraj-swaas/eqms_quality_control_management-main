/* Classification : CONFIDENTIAL */
import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import logger from '../loggers/common-loggers.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';

const {
  HTTP_STATUS: { NOT_FOUND, INTERNAL_SERVER_ERROR,BAD_REQUEST },
  ERROR_MESSAGES: { INVALID_API_URL, UNEXPECTED_ERROR },
  PRISMA_ERROR_MESSAGE,
  PRISMA_ERROR_CODES: { P2002, P2003, P2004, P2025, P2014, P2015, P2016, P2017 },
  PRISMA_ERROR_NAMES: { REQUEST_ERROR, VALIDATION_ERROR }
} = commonConstants;

const {
  ERROR,
  COMMON_METHODS: { ERROR_HANDLER }
} = loggerConstants;

const constructPrismaErrorMessage = (errorCode, errorName) => {
  /**
   * Function Name: constructPrismaErrorMessage
   * Params: errorCode, errorName
   * Description: Constructs user-friendly error messages for Prisma errors
   * Author: Aravind Sekar
   * Created: 02-09-2025
   */
  switch (errorCode) {
  case P2002: {
    // Unique constraint failed
    return PRISMA_ERROR_MESSAGE.P2002;
  }
  case P2003: {
    // Foreign key constraint failed
    return PRISMA_ERROR_MESSAGE.P2003;
  }
  case P2004: {
    // A constraint failed on the database
    return PRISMA_ERROR_MESSAGE.P2004;
  }
  case P2025: {
    // Record not found
    return PRISMA_ERROR_MESSAGE.P2025;
  }
  case P2014: {
    // The change you are trying to make would violate the required relation
    return PRISMA_ERROR_MESSAGE.P2014;
  }
  case P2015: {
    // A related record could not be found
    return PRISMA_ERROR_MESSAGE.P2015;
  }
  case P2016: {
    // Query interpretation error
    return PRISMA_ERROR_MESSAGE.P2016;
  }
  case P2017: {
    // The records for relation are not connected
    return PRISMA_ERROR_MESSAGE.P2017;
  }
  default:
    return PRISMA_ERROR_MESSAGE.P2000;
  }
};

const resourceNotFoundErrorHandler = (req, res, next) => {
  const errorMessage = apiResponse.createMessageString(req, INVALID_API_URL);
  const response = apiResponse.errorResponse(NOT_FOUND, errorMessage);
  res.status(NOT_FOUND).send(response);
};

const commonErrorHandler = async (err, req, res, next) => {
  let statusCode = err?.response?.status || err?.status || INTERNAL_SERVER_ERROR;
  let message = err?.response?.message || err?.message || UNEXPECTED_ERROR;
  const errorCode = req?.uniqueId || err?.errno || err?.errorCode;

  // Handle Prisma errors specifically
  if (err?.name === REQUEST_ERROR || err?.name === VALIDATION_ERROR) {
    // Construct user-friendly message based on error code and meta
    const constructedMessage = constructPrismaErrorMessage(err.code, err.name);
    message = constructedMessage;
    statusCode = BAD_REQUEST; // Bad Request for known Prisma errors
  }

  const errorMessage = apiResponse.createMessageString(req, message);
  const description = err?.description || message;
  const response = apiResponse.errorResponse(statusCode, errorMessage, err, errorCode, description);
  const commonLoggerObj = {
    uniqueId: req.uniqueId,
    methodName: ERROR_HANDLER,
    type: ERROR,
    message: errorMessage
  };
  const messageObj = createLogMessageObj(commonLoggerObj);
  logger.error(messageObj);
  res.status(statusCode).json(response);
};

export default { commonErrorHandler, resourceNotFoundErrorHandler };
