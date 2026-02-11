/**
 * File Name: equipment-item-controller.js
 * Description: Controller layer for Equipment Item module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import equipmentItemConstants from '../constants/equipment-item-constants.js';
import { EquipmentItemRequestDTO } from '../DTOs/equipment-item-dto.js';
import equipmentItemService from '../services/equipment-item-service.js';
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
  CONTROLLER_NAMES: { GET_EQUIPMENT_ITEM_LIST }
} = equipmentItemConstants;

const { INFO } = loggerConstants;

class EquipmentItemController {
  /**
   * Handles HTTP GET request to fetch the list of equipment items
   * @param {Object} req - Express request object
   * @param {string} req.uniqueId - The unique correlation ID
   * @param {Object} req.dbConnection - The database connection
   * @param {Object} req.headers - Request headers containing tenant and organization info
   * @param {Object} req.query - Query parameters containing filters
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>} JSON response with equipment item list
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  getEquipmentItemList = async (req, res, next) => {
    try {
      const commonLoggerObj = {
        uniqueId: req.uniqueId,
        methodName: GET_EQUIPMENT_ITEM_LIST,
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
      const requestObj = EquipmentItemRequestDTO.getEquipmentItemListRequestDTO({
        ...headers,
        ...query
      });

      const equipmentItemResponse = await equipmentItemService.fetchEquipmentItemList(
        requestObj,
        uniqueId,
        dbConnection
      );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, equipmentItemResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export default new EquipmentItemController();

