/**
 * File Name: equipment-item-repository.js
 * Description: Repository layer for Equipment Item module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import baseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import equipmentItemConstants from '../constants/equipment-item-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { GetEquipmentItemListResponseDTO } from '../DTOs/equipment-item-dto.js';
import commonConstants from '../constants/common-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: { FIND_EQUIPMENT_ITEM_LIST },
  MODELS: { EQUIPMENT_ITEM_MODEL }
} = equipmentItemConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  MODULE_TYPE: { REPO }
} = commonConstants;

const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class EquipmentItemRepository extends baseRepository {
  /**
   * Fetches a list of equipment items based on the provided filters
   * @description Retrieves equipment item data from the database
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.equipmentItemId] - Optional equipment item ID filter
   * @param {number} [payload.equipmentId] - Optional equipment ID filter (fk_eqms_equipment_lk_id)
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of equipment item records
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  findEquipmentItemList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_EQUIPMENT_ITEM_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      if (payload.equipmentId !== null) {
        whereCondition.fk_eqms_equipment_lk_id = payload.equipmentId;
      }

      if (payload.status !== null) {
        whereCondition.status = payload.status;
      }

      const joins = {
        select: {
          id: true,
          equipment_item: true,
          status: true
        }
      };

      const equipmentItemList = await this.fetchAllRecord({
        prisma: db,
        model: EQUIPMENT_ITEM_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const response = GetEquipmentItemListResponseDTO.getEquipmentItemListResponseDTO(
        equipmentItemList
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  };
}

export default new EquipmentItemRepository();

