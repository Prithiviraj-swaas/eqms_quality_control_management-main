/**
 * File Name: sanity-specification-checklist-controller.js
 * Description: Controller layer for Sanity Specification Checklist module
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */

import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import sanitySpecChecklistConstants from '../constants/sanity-specification-checklist-constants.js';
import { SanitySpecChecklistRequestDTO } from '../DTOs/sanity-specification-checklist-dto.js';
import sanitySpecChecklistService from '../services/sanity-specification-checklist-service.js';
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
    GET_SANITY_SPEC_CHECKLIST_LIST,
    GET_SANITY_SPEC_CHECKLIST_BY_ID,
    UPSERT_SANITY_SPEC_CHECKLIST,
    GET_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
    DELETE_SANITY_SPEC_CHECKLIST
  }
} = sanitySpecChecklistConstants;

const { INFO } = loggerConstants;

/**
 * @description Controller class for Sanity Specification Checklist HTTP handlers
 * @class
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */
class SanitySpecChecklistController {
  /**
   * @description Handles HTTP GET request to fetch sanity specification checklist list
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.query - Query parameters (filters)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  getSanitySpecChecklistList = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_SANITY_SPEC_CHECKLIST_LIST,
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
      const requestObj = SanitySpecChecklistRequestDTO.getSanitySpecChecklistListRequestDTO({
        ...headers,
        ...query
      });

      const checklistResponse = await sanitySpecChecklistService.fetchSanitySpecChecklistList(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, checklistResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @description Handles HTTP GET request to fetch sanity specification checklist by ID
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.params - URL parameters containing checklist ID
   * @param {Object} req.query - Query parameters (purchase_order_id filter)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  getSanitySpecChecklistById = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_SANITY_SPEC_CHECKLIST_BY_ID,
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

      const { uniqueId, dbConnection, headers, params, query } = req;
      const { user_id } = req.userClaims;

      const requestObj = SanitySpecChecklistRequestDTO.getSanitySpecChecklistByIdRequestDTO({
        ...headers,
        ...params,
        ...query,
        user_id
      });

      const checklistResponse = await sanitySpecChecklistService.fetchSanitySpecChecklistById(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, checklistResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @description Handles HTTP POST request to upsert sanity specification checklist
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.body - Request body containing checklist data
   * @param {Object} req.userClaims - Authenticated user claims
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  upsertSanitySpecChecklist = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: UPSERT_SANITY_SPEC_CHECKLIST,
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

      const requestObj = SanitySpecChecklistRequestDTO.upsertSanitySpecChecklistRequestDTO({
        ...headers,
        ...body,
        created_by: user_id,
        modified_by: user_id
      });

      const checklistResponse = await sanitySpecChecklistService.upsertSanitySpecChecklist(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(CREATED, successMessage, checklistResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(CREATED).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @description Handles HTTP GET request to fetch sanity specification checklist groups dropdown
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.query - Query parameters (status filter)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  getSanitySpecChecklistGroupDropdown = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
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
      const requestObj =
        SanitySpecChecklistRequestDTO.getSanitySpecChecklistGroupDropdownRequestDTO({
          ...headers,
          ...query
        });

      const groupResponse = await sanitySpecChecklistService.fetchSanitySpecChecklistGroupDropdown(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, groupResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @description Handles HTTP DELETE request to soft delete a sanity spec checklist
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   * @param {import('express').NextFunction} next
   * @returns {Promise<void>}
   */
  deleteSanitySpecChecklist = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: DELETE_SANITY_SPEC_CHECKLIST,
        type: INFO,
        moduleName: MODULE_NAME
      };
      const messageObj = { process: DELETE, module: MODULE_NAME, type: CONTROLLER };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { user_id } = req.userClaims;
      const { uniqueId, dbConnection, headers, params } = req;
      const requestObj = {
        tenantKey: parseInt(headers.tenant_key),
        organizationId: parseInt(headers.org_id),
        sanitySpecChecklistId: parseInt(params.sanity_specification_checklist_id),
        modifiedBy: parseInt(user_id)
      };

      await sanitySpecChecklistService.deleteSanitySpecChecklist(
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

export default new SanitySpecChecklistController();
