/**
 * File Name: equipment-calibration-repository.js
 * Description: Repository layer for Equipment Calibration module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import baseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import equipmentCalibrationConstants from '../constants/equipment-calibration-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { GetEquipmentCalibrationListResponseDTO } from '../DTOs/equipment-calibration-dto.js';
import commonConstants from '../constants/common-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: { FIND_EQUIPMENT_CALIBRATION_LIST },
  MODELS: { EQUIPMENT_CALIBRATION_MODEL }
} = equipmentCalibrationConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  MODULE_TYPE: { REPO }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class EquipmentCalibrationRepository extends baseRepository {
  /**
   * Fetches a list of equipment calibration records based on the provided filters
   * @description Retrieves equipment calibration data from the database
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.equipmentCalibrationId] - Optional equipment calibration ID filter
   * @param {number} [payload.equipmentItemId] - Optional equipment item ID filter
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of equipment calibration records
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  findEquipmentCalibrationList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_EQUIPMENT_CALIBRATION_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Build where condition
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      // Add equipment item ID filter if provided
      if (payload.equipmentItemId !== null) {
        whereCondition.fk_eqms_equipment_item_id = payload.equipmentItemId;
      }

      // Add status filter if provided
      if (payload.status !== null) {
        whereCondition.status = payload.status;
      }

      // Build joins for related data (select only needed fields)
      const joins = {
        select: {
          id: true,
          calibration_status: true,
          calibration_date: true,
          calibration_due_date: true,
          fk_eqms_file_id: true,
          status: true
        }
      };

      // Fetch equipment calibration list from database
      const equipmentCalibrationList = await this.fetchAllRecord({
        prisma: db,
        model: EQUIPMENT_CALIBRATION_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      // Transform response using DTO
      const response =
        GetEquipmentCalibrationListResponseDTO.getEquipmentCalibrationListResponseDTO(
          equipmentCalibrationList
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

export default new EquipmentCalibrationRepository();
