/**
 * File Name: initiate-inspection-controller.js
 * Description: Controller class for Initiate Inspection HTTP handlers
 * Author: Esakkiraja
 * Created Date: 2025-11-19
 * @classification Confidential
 */

import initiateInspectionService from '../services/initiate-inspection-service.js';
import { InitiateInspectionRequestDTO } from '../DTOs/initiate-inspection-dto.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import initiateInspectionConstants from '../constants/initiate-inspection-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createCommonLoggerObj, createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  MODULE_NAME,
  CONTROLLER_NAMES: { UPSERT_INITIATE_INSPECTION, GET_INITIATE_INSPECTION_BY_ID }
} = initiateInspectionConstants;

const {
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { UPSERT, FETCH }
  },
  HTTP_STATUS: { CREATED, OK },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

/**
 * @description Controller class for Initiate Inspection HTTP handlers
 * @class
 * @author Esakkiraja
 * @created 2025-11-19
 * @classification Confidential
 */
class InitiateInspectionController {
  /**
   * @description Handles HTTP POST request to upsert initiate inspection
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.body - Request body containing inspection data
   * @param {Object} req.userClaims - Authenticated user claims
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async upsertInitiateInspection(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        UPSERT_INITIATE_INSPECTION,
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

      const { user_id } = req.userClaims;
      const { uniqueId, dbConnection, headers, body, files } = req;

      const requestObj = InitiateInspectionRequestDTO.upsertInitiateInspectionRequestDTO({
        ...headers,
        ...body,
        user_id,
        files
      });

      requestObj.authorization = headers.authorization;
      requestObj.rbacToken = headers.rbac_token;
      requestObj.roleId = headers.role_id;

      await initiateInspectionService.upsertInitiateInspection(requestObj, uniqueId, dbConnection);

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const statusCode = requestObj.incomingInspectionResultId ? OK : CREATED;
      const response = apiResponse.successResponse(statusCode, successMessage);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @description Handles HTTP GET request to fetch initiate inspection by goods inward detail ID
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.query - Query parameters containing goods_inward_detail_id and part_quantity_type
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async getInitiateInspectionById(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        GET_INITIATE_INSPECTION_BY_ID,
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

      const { uniqueId, dbConnection, headers, params, query } = req;
      const { user_id } = req.userClaims;
      const requestObj = InitiateInspectionRequestDTO.getInitiateInspectionByIdRequestDTO({
        ...headers,
        ...params,
        ...query,
        user_id
      });

      requestObj.authorization = headers.authorization;
      requestObj.rbacToken = headers.rbac_token;
      requestObj.roleId = headers.role_id;

      const initiateInspectionResponse =
        await initiateInspectionService.fetchInitiateInspectionById(
          requestObj,
          uniqueId,
          dbConnection
        );
      const { response, actionControl } = initiateInspectionResponse;
      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const responseData = apiResponse.successResponse(
        OK,
        successMessage,
        response,
        null,
        actionControl
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(responseData);
    } catch (error) {
      next(error);
    }
  }
}

export default new InitiateInspectionController();
