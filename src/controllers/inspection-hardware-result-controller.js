/**
 * @description Controller class for Inspection Hardware Result HTTP handlers
 * @file inspection-hardware-result-controller.js
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
import inspectionHardwareResultService from '../services/inspection-hardware-result-service.js';
import { InspectionHardwareResultRequestDTO } from '../DTOs/inspection-hardware-result-dto.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import inspectionHardwareResultConstants from '../constants/inspection-hardware-result-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import {
  createCommonLoggerObj,
  createLogMessageObj
} from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  MODULE_NAME,
  CONTROLLER_NAMES: {
    GET_INSPECTION_HARDWARE_RESULT_BY_ID,
    UPSERT_INSPECTION_HARDWARE_RESULT
  }
} = inspectionHardwareResultConstants;

const {
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT }
  },
  HTTP_STATUS: { OK, CREATED },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

/**
 * @description Controller class for Inspection Hardware Result HTTP handlers
 * @class
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
class InspectionHardwareResultController {
  /**
   * @description Handles HTTP GET request to fetch inspection hardware result by ID
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.params - URL parameters containing inspection_hardware_result_id
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async getInspectionHardwareResultById(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        GET_INSPECTION_HARDWARE_RESULT_BY_ID,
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

      const { uniqueId, dbConnection, headers, params, userClaims } = req;
      const { user_id } = userClaims;
      const requestObj =
        InspectionHardwareResultRequestDTO.getInspectionHardwareResultByIdRequestDTO(
          {
            ...headers,
            ...params
          }
        );
      requestObj.authorization = req.headers.authorization;
      requestObj.rbacToken = req.headers.rbac_token;
      requestObj.roleId = req.headers.role_id;
      requestObj.userId = user_id;
      const inspectionHardwareResultResponse =
        await inspectionHardwareResultService.fetchInspectionHardwareResultById(
          requestObj,
          uniqueId,
          dbConnection
        );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        OK,
        successMessage,
        inspectionHardwareResultResponse
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @description Handles HTTP POST request to upsert single hardware result
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.body - Request body containing hardware data
   * @param {Object} req.files - Uploaded files (if any)
   * @param {Object} req.userClaims - User claims from authentication
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async upsertInspectionHardwareResult(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        UPSERT_INSPECTION_HARDWARE_RESULT,
        MODULE_NAME,
        INFO
      );
      const messageObj = {
        process: UPSERT,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { uniqueId, dbConnection, headers, body, files } = req;
      const { user_id } = req.userClaims;

      const requestObj =
        InspectionHardwareResultRequestDTO.upsertHardwareResultRequestDTO({
          ...headers,
          ...body,
          files,
          created_by: user_id,
          modified_by: user_id
        });
      requestObj.authorization = headers.authorization;
      requestObj.rbacToken = headers.rbac_token;
      requestObj.roleId = headers.role_id;
      await inspectionHardwareResultService.upsertInspectionHardwareResult(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const statusCode = requestObj.incomingInspectionHardwareResultId
        ? OK
        : CREATED;
      const response = apiResponse.successResponse(statusCode, successMessage);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default new InspectionHardwareResultController();
