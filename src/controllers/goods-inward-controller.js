/**
 * File Name: goods-inward-controller.js
 * Description: Controller layer for Goods Inward module
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import goodsInwardConstants from '../constants/goods-inward-constants.js';
import { GoodsInwardRequestDTO } from '../DTOs/goods-inward-dto.js';
import goodsInwardService from '../services/goods-inward-service.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  HTTP_STATUS: { OK },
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
  CONTROLLER_NAMES: { GET_GOODS_INWARD_LIST, GET_GOODS_INWARD_LIST_BY_ID, UPSERT_GOODS_INWARD }
} = goodsInwardConstants;

const { INFO } = loggerConstants;

class GoodsInwardController {
  /**
   * Handles HTTP GET request to fetch the list of goods inward records
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.query - Query parameters containing filters
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with goods inward list
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  getGoodsInwardList = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_GOODS_INWARD_LIST,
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
      const requestObj = GoodsInwardRequestDTO.getGoodsInwardListRequestDTO({
        ...headers,
        ...query
      });

      const goodsInwardResponse = await goodsInwardService.fetchGoodsInwardList(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, goodsInwardResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handles HTTP GET request to fetch a specific goods inward record by ID
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.params - URL parameters containing goods inward ID
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with goods inward details
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  getGoodsInwardListById = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_GOODS_INWARD_LIST_BY_ID,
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

      const { uniqueId, dbConnection, headers, params, userClaims } = req;
      const { user_id } = userClaims;
      const requestObj = GoodsInwardRequestDTO.getGoodsInwardListByIdRequestDTO({
        ...headers,
        ...params,
        user_id
      });

      const goodsInwardResponse = await goodsInwardService.fetchGoodsInwardListById(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, goodsInwardResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handles HTTP DELETE request to soft delete goods inward record
   * Description: Sets status to INACTIVE (0) for the given goods_inward_id
   * Payload (passed in params/headers):
   *  - tenant_key (header): number
   *  - org_id (header): number
   *  - goods_inward_id (param): number
   *  - user_id (from claims): number
   * Author: Jaswanth Kumar
   * Created Date: 2025-11-12
   * @returns {Promise<void>} JSON success response
   */
  deleteGoodsInward = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: goodsInwardConstants.CONTROLLER_NAMES.DELETE_GOODS_INWARD,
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

      const { uniqueId, dbConnection, headers, params } = req;
      const { user_id } = req.userClaims;
      const requestObj = GoodsInwardRequestDTO.getGoodsInwardDeleteRequestDTO({
        ...headers,
        ...params,
        user_id
      });

      await goodsInwardService.deleteGoodsInward(requestObj, uniqueId, dbConnection);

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

  /**
   * Handles HTTP POST request to upsert goods inward record
   * @description Creates or updates goods inward record based on goods_inward_id
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.body - Request body containing goods inward data
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with upserted goods inward record
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  upsertGoodsInward = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: UPSERT_GOODS_INWARD,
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

      const { uniqueId, dbConnection, headers, body } = req;
      const { user_id } = req.userClaims;
      const requestObj = GoodsInwardRequestDTO.getGoodsInwardUpsertRequestDTO({
        ...headers,
        ...body,
        user_id
      });
      const goodsInwardId = await goodsInwardService.upsertGoodsInward(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, goodsInwardId);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export default new GoodsInwardController();
