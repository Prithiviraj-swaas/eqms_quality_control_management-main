/**
 * File Name: incoming-inspection-controller.js
 * Description: Controller class for Incoming Inspection HTTP handlers
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * @classification Confidential
 */

import incomingInspectionService from '../services/incoming-inspection-service.js';
import { IncomingInspectionRequestDTO } from '../DTOs/incoming-inspection-dto.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import incomingInspectionConstants from '../constants/incoming-inspection-constants.js';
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
    GET_INCOMING_INSPECTION_LIST,
    GET_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID
  }
} = incomingInspectionConstants;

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
 * @description Controller class for Incoming Inspection HTTP handlers
 * @class
 * @author Esakkiraja
 * @created 2025-11-04
 * @classification Confidential
 */
class IncomingInspectionController {
  /**
   * @description Handles HTTP GET request to fetch incoming inspection list
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.query - Query parameters (status optional)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Dinesh
   * @created 2026-01-12
   * @classification Confidential
   */
  async getIncomingInspectionList(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        GET_INCOMING_INSPECTION_LIST,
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
      const requestObj =
        IncomingInspectionRequestDTO.getIncomingInspectionListRequestDTO({
          ...headers,
          ...query
        });

      const incomingInspectionResponse =
        await incomingInspectionService.fetchIncomingInspectionList(
          requestObj,
          uniqueId,
          dbConnection
        );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        OK,
        successMessage,
        incomingInspectionResponse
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
   * @description Handles HTTP GET request to fetch incoming inspection by ID
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.params - URL parameters containing purchase_order_id
   * @param {Object} req.query - Query parameters containing incoming_inspection_id (optional)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  async getIncomingInspectionByPurchaseOrderId(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        GET_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID,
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
      const requestObj =
        IncomingInspectionRequestDTO.getIncomingInspectionByPurchaseOrderIdRequestDTO(
          {
            ...headers,
            ...params,
            ...query
          }
        );

      const incomingInspectionResponse =
        await incomingInspectionService.fetchIncomingInspectionByPurchaseOrderId(
          requestObj,
          uniqueId,
          dbConnection
        );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        OK,
        successMessage,
        incomingInspectionResponse
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default new IncomingInspectionController();
