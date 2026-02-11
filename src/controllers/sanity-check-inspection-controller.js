/**
 * File Name: sanity-check-inspection-controller.js
 * Description: Controller layer for sanity check inspection HTTP requests
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */

import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import sanityCheckInspectionConstants from '../constants/sanity-check-inspection-constants.js';
import { SanityCheckInspectionRequestDTO } from '../DTOs/sanity-check-inspection-dto.js';
import sanityCheckInspectionService from '../services/sanity-check-inspection-service.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  HTTP_STATUS: { OK, CREATED },
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT, DELETE }
  },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_NAME,
  CONTROLLER_NAMES: {
    UPSERT_SANITY_CHECK_INSPECTION,
    GET_SANITY_CHECK_INSPECTION_BY_ID,
    GET_SANITY_CHECK_INSPECTION_LIST,
    DELETE_SANITY_CHECK_INSPECTION
  }
} = sanityCheckInspectionConstants;

const { INFO } = loggerConstants;

class SanityCheckInspectionController {
  /**
   * Handles HTTP GET request to fetch sanity check inspection list
   * @description Retrieves list of sanity check inspections with optional filters
   * @function getSanityCheckInspectionList
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.query - Query parameters (status, purchase_order_id, part_detail_id)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response with inspection list
   * @throws {Error} Passes errors to error handling middleware
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  getSanityCheckInspectionList = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_SANITY_CHECK_INSPECTION_LIST,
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

      const requestObj = SanityCheckInspectionRequestDTO.getSanityCheckInspectionListRequestDTO({
        ...headers,
        ...query
      });

      const inspectionList = await sanityCheckInspectionService.getSanityCheckInspectionList(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, inspectionList);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handles HTTP GET request to fetch sanity check inspection by ID
   * @description Retrieves detailed information about a specific sanity check inspection
   * including spec results and supporting files with DMS data
   * @function getSanityCheckInspectionById
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.query - Query parameters (sanity_check_inspection_id, purchase_order_id, part_detail_id)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response with inspection details
   * @throws {Error} Passes errors to error handling middleware
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  getSanityCheckInspectionById = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_SANITY_CHECK_INSPECTION_BY_ID,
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

      const { uniqueId, dbConnection, headers, query, userClaims } = req;
      const { user_id } = userClaims;

      const requestObj = SanityCheckInspectionRequestDTO.getSanityCheckInspectionByIdRequestDTO({
        ...headers,
        ...query,
        user_id
      });

      // Add authorization and RBAC token for file fetching
      requestObj.authorization = headers.authorization;
      requestObj.rbacToken = headers.rbac_token;
      requestObj.roleId = headers.role_id;
      // Ensure user_id is passed for draft functionality
      requestObj.userId = user_id;
      requestObj.createdBy = user_id;

      const inspectionResponse = await sanityCheckInspectionService.getSanityCheckInspectionById(
        requestObj,
        uniqueId,
        dbConnection
      );
      const {getInspectionResponse ,actionControl} = inspectionResponse;
      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response =
      apiResponse.successResponse(OK, successMessage, getInspectionResponse,null,actionControl);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handles HTTP POST request to upsert sanity check inspection
   * @description Processes multipart form data to create or update inspection with file uploads
   * @function upsertSanityCheckInspection
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.body - Request body containing inspection data
   * @param {Array} req.files - Uploaded files (via multer)
   * @param {Object} req.userClaims - Authenticated user claims
   * @param {number} req.userClaims.user_id - User ID from token
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response with success status
   * @throws {Error} Passes errors to error handling middleware
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  upsertSanityCheckInspection = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: UPSERT_SANITY_CHECK_INSPECTION,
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
      const { uniqueId, dbConnection, headers, body, files } = req;

      const requestObj = SanityCheckInspectionRequestDTO.upsertSanityCheckInspectionRequestDTO({
        ...headers,
        ...body,
        files: files || [],
        created_by: user_id,
        modified_by: user_id
      });

      // Add authorization and RBAC token for file operations
      requestObj.authorization = headers.authorization;
      requestObj.rbacToken = headers.rbac_token;
      requestObj.roleId = headers.role_id;
      // Ensure user_id is passed for draft functionality
      requestObj.userId = user_id;

      await sanityCheckInspectionService.upsertSanityCheckInspection(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const statusCode = requestObj.sanityCheckInspectionId ? OK : CREATED;
      const response = apiResponse.successResponse(statusCode, successMessage);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handles HTTP DELETE request to delete sanity check inspection
   * @description Soft deletes sanity check inspection record (main table only)
   * @function deleteSanityCheckInspection
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.params - URL parameters containing sanity_check_inspection_id
   * @param {Object} req.userClaims - Authenticated user claims
   * @param {number} req.userClaims.user_id - User ID from token
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response with success status
   * @throws {Error} Passes errors to error handling middleware
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  deleteSanityCheckInspection = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: DELETE_SANITY_CHECK_INSPECTION,
        type: INFO,
        moduleName: MODULE_NAME
      };
      const messageObj = {
        process: DELETE,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { user_id } = req.userClaims;
      const { uniqueId, dbConnection, headers, params } = req;

      const requestObj = {
        tenantKey: parseInt(headers.tenant_key),
        organizationId: parseInt(headers.org_id),
        sanityCheckInspectionId: parseInt(params.sanity_check_inspection_id),
        modifiedBy: user_id
      };

      await sanityCheckInspectionService.deleteSanityCheckInspection(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export default new SanityCheckInspectionController();
