/**
 * File Name: equipment-calibration-service.js
 * Description: Service layer for Equipment Calibration module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import equipmentCalibrationConstants from '../constants/equipment-calibration-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import equipmentCalibrationRepository from '../repositories/equipment-calibration-repository.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: { FETCH_EQUIPMENT_CALIBRATION_LIST }
} = equipmentCalibrationConstants;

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

class EquipmentCalibrationService {
  /**
   * Fetches the list of equipment calibrations from the repository
   * @description Retrieves equipment calibration data based on filter criteria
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
  fetchEquipmentCalibrationList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_EQUIPMENT_CALIBRATION_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const equipmentCalibrationResponse = await equipmentCalibrationRepository.findEquipmentCalibrationList(
        payload,
        correlationId,
        db
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return equipmentCalibrationResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
}

export default new EquipmentCalibrationService();

