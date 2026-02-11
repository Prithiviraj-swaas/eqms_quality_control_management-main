/**
 * File Name: inspection-software-result-controller.js
 * Description: Controller class for Inspection Software Result HTTP handlers
 * Author: Esakkiraja
 * Created Date: 2025-11-14
 * @classification Confidential
 */

import inspectionSoftwareResultService from '../services/inspection-software-result-service.js';
import { InspectionSoftwareResultRequestDTO } from '../DTOs/inspection-software-result-dto.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import inspectionSoftwareResultConstants from '../constants/inspection-software-result-constants.js';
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
    UPSERT_INSPECTION_SOFTWARE_RESULT,
    GET_INSPECTION_SOFTWARE_RESULT_BY_ID
  }
} = inspectionSoftwareResultConstants;

const {
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { UPSERT, FETCH }
  },
  HTTP_STATUS: { OK, CREATED },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

/**
 * @description Controller class for Inspection Software Result HTTP handlers
 * @class
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
class InspectionSoftwareResultController {
  /**
   * @description Handles HTTP POST request to upsert single inspection software result
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.body - Request body containing inspection software result data
   * @param {Object} req.files - Uploaded files (if any)
   * @param {Object} req.userClaims - User claims from authentication
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async upsertInspectionSoftwareResult(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        UPSERT_INSPECTION_SOFTWARE_RESULT,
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

      const { uniqueId, dbConnection, headers, body } = req;
      const { files } = req;
      const { user_id } = req.userClaims;

      const requestObj =
        InspectionSoftwareResultRequestDTO.upsertInspectionSoftwareResultRequestDTO(
          {
            ...headers,
            ...body,
            files,
            created_by: user_id,
            modified_by: user_id
          }
        );
      requestObj.authorization = headers.authorization;
      requestObj.rbacToken = headers.rbac_token;
      requestObj.roleId = headers.role_id;
      await inspectionSoftwareResultService.upsertInspectionSoftwareResult(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const statusCode = requestObj.incomingInspectionSoftwareResultId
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

  async getInspectionSoftwareResultById(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        GET_INSPECTION_SOFTWARE_RESULT_BY_ID,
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
      const { uniqueId, dbConnection, headers, params } = req;
      const requestObj =
        InspectionSoftwareResultRequestDTO.getInspectionSoftwareResultByIdRequestDTO(
          {
            ...headers,
            ...params
          }
        );
      requestObj.authorization = headers.authorization;
      requestObj.rbacToken = headers.rbac_token;
      requestObj.roleId = headers.role_id;
      const softwareResultResponse =
        await inspectionSoftwareResultService.fetchInspectionSoftwareResultById(
          requestObj,
          uniqueId,
          dbConnection
        );
      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        OK,
        successMessage,
        softwareResultResponse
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

export default new InspectionSoftwareResultController();
