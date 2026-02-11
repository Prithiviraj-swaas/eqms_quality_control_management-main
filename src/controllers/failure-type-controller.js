/**
 * File Name: failure-type-controller.js
 * Description: Controller layer for Failure Type module
 * Author: Esakkiraja
 * Created Date: 2025-11-18
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import failureTypeConstants from '../constants/failure-type-constants.js';
import { FailureTypeRequestDTO } from '../DTOs/failure-type-dto.js';
import failureTypeService from '../services/failure-type-service.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  HTTP_STATUS: { OK },
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_NAME,
  CONTROLLER_NAMES: { GET_FAILURE_TYPE_LIST }
} = failureTypeConstants;

const { INFO } = loggerConstants;

class FailureTypeController {
  /**
   * Handles HTTP GET request to fetch the list of failure types
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.query - Query parameters containing filters
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with failure type list
   * @author Esakkiraja
   * @created 2025-11-18
   * @classification Confidential
   */
  getFailureTypeList = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_FAILURE_TYPE_LIST,
        type: INFO,
        moduleName: MODULE_NAME
      };
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { uniqueId, dbConnection, headers, query } = req;
      const requestObj = FailureTypeRequestDTO.getFailureTypeListRequestDTO({
        ...headers,
        ...query
      });

      const failureTypeResponse = await failureTypeService.fetchFailureTypeList(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, failureTypeResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export default new FailureTypeController();

