/**
 * File Name: record-generation-controller.js
 * Description: Controller class for Record Generation HTTP handlers
 * Author: Auto-generated
 * Created Date: 2025-12-08
 * @classification Confidential
 */

import recordGenerationService from '../services/record-generation-service.js';
import { RecordGenerationRequestDTO } from '../DTOs/record-generation-dto.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import recordGenerationConstants from '../constants/record-generation-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createCommonLoggerObj, createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  MODULE_NAME,
  CONTROLLER_NAMES: { GET_INCOMING_INSPECTION_VARIABLES }
} = recordGenerationConstants;

const {
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  HTTP_STATUS: { OK },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

/**
 * @description Controller class for Record Generation HTTP handlers
 * @class
 * @author Auto-generated
 * @created 2025-12-08
 * @classification Confidential
 */
class RecordGenerationController {
  /**
   * @description Handles HTTP GET request to get incoming inspection variables
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.query - Query parameters containing incoming_inspection_results_id
   * @param {Object} req.userClaims - Authenticated user claims
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Auto-generated
   * @created 2025-12-08
   * @classification Confidential
   */
  async getIncomingInspectionVariables(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        GET_INCOMING_INSPECTION_VARIABLES,
        MODULE_NAME,
        INFO
      );
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { uniqueId, dbConnection, headers, query } = req;
      const { user_id } = req.userClaims;

      const requestObj = RecordGenerationRequestDTO.buildIncomingInspectionRequestDTO({
        ...headers,
        ...query,
        user_id,
        data: query.data || null
      });

      const recordData = await recordGenerationService.fetchIncomingInspectionVariables(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const responseData = apiResponse.successResponse(OK, successMessage, recordData);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(responseData);
    } catch (error) {
      next(error);
    }
  }
}

export default new RecordGenerationController();
