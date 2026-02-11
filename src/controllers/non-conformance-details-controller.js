/**
 * File Name: non-conformance-details-controller.js
 * Description: Controller layer for Non-Conformance Details module
 * Author: Venkata Surya
 * Created Date: 2025-11-12
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import nonConformanceDetailsConstants from '../constants/non-conformance-details-constants.js';
import { NonConformanceDetailsRequestDTO } from '../DTOs/non-conformance-details-dto.js';
import nonConformanceDetailsService from '../services/non-conformance-details-service.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  HTTP_STATUS: { OK, CREATED },
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT }
  },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_NAME,
  CONTROLLER_NAMES: {
    GET_NON_CONFORMANCE_DETAILS_LIST,
    GET_NON_CONFORMANCE_DETAILS_BY_ID,
    UPSERT_NON_CONFORMANCE_DETAILS
  }
} = nonConformanceDetailsConstants;

const { INFO } = loggerConstants;

class NonConformanceDetailsController {
  /**
   * Handles HTTP GET request to fetch the list of non-conformance details
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.query - Query parameters containing filters
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with non-conformance details list
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  getNonConformanceDetailsList = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_NON_CONFORMANCE_DETAILS_LIST,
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
      const requestObj = NonConformanceDetailsRequestDTO
        .getNonConformanceDetailsListRequestDTO({
          ...headers,
          ...query
        });

      const nonConformanceResponse = await nonConformanceDetailsService
        .fetchNonConformanceDetailsList(
          requestObj,
          uniqueId,
          dbConnection
        );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        OK,
        successMessage,
        nonConformanceResponse
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handles HTTP GET request to fetch non-conformance details by inspection result ID
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.params - Route parameters containing inspection_result_id
   * @param {Object} req.query - Query parameters containing optional non_conformance_details_id
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with non-conformance details
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  getNonConformanceDetailsById = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_NON_CONFORMANCE_DETAILS_BY_ID,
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

      const { uniqueId, dbConnection, headers, params, query, userClaims } = req;
      const requestObj = NonConformanceDetailsRequestDTO
        .getNonConformanceDetailsByIdRequestDTO({
          ...headers,
          ...params,
          ...query,
          user_id: userClaims.user_id
        });

      const nonConformanceResponse = await nonConformanceDetailsService
        .fetchNonConformanceDetailsById(
          requestObj,
          uniqueId,
          dbConnection
        );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        OK,
        successMessage,
        nonConformanceResponse
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handles HTTP POST request to upsert non-conformance details
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.body - Request body containing non-conformance details data
   * @param {Object} req.files - Uploaded files (if any)
   * @param {Object} req.userClaims - User claims from authentication
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with upsert result
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  upsertNonConformanceDetails = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: UPSERT_NON_CONFORMANCE_DETAILS,
        type: INFO,
        moduleName: MODULE_NAME
      };
      const messageObj = {
        process: UPSERT,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { user_id } = req.userClaims;
      const { uniqueId, dbConnection, headers, body } = req;
      const files = req.files || [];

      const requestObj = NonConformanceDetailsRequestDTO
        .upsertNonConformanceDetailsRequestDTO({
          ...headers,
          ...body,
          user_id,
          authorization: headers.authorization || headers.Authorization,
          rbac_token: headers.rbac_token,
          role_id: headers.role_id
        });

      requestObj.documentsToCreate = files;

      const nonConformanceResponse = await nonConformanceDetailsService
        .upsertNonConformanceDetails(
          requestObj,
          uniqueId,
          dbConnection
        );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        requestObj.nonConformanceDetailsId ? OK : CREATED,
        successMessage,
        nonConformanceResponse
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(requestObj.nonConformanceDetailsId ? OK : CREATED).json(response);
    } catch (error) {
      next(error);
    }
  };

}

export default new NonConformanceDetailsController();

