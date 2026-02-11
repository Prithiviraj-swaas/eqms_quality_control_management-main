/**
 * File Name: equipment-item-service.js
 * Description: Service layer for Equipment Item module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import equipmentItemConstants from '../constants/equipment-item-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import equipmentItemRepository from '../repositories/equipment-item-repository.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: { FETCH_EQUIPMENT_ITEM_LIST }
} = equipmentItemConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  }
} = commonConstants;

class EquipmentItemService {
  /**
   * Fetches the list of equipment items from the repository
   * @description Retrieves equipment item data based on filter criteria
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.equipmentItemId] - Optional equipment item ID filter
   * @param {number} [payload.equipmentId] - Optional equipment ID filter
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of equipment item records
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  fetchEquipmentItemList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_EQUIPMENT_ITEM_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const equipmentItemResponse =
        await equipmentItemRepository.findEquipmentItemList(
          payload,
          correlationId,
          db
        );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return equipmentItemResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
}

export default new EquipmentItemService();
