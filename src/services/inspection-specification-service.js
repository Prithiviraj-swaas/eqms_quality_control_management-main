/**
 * File Name: test-procedure-inspection-service.js
 * Description: Service layer for Test Procedure Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-15
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import {
  createCommonLoggerObj,
  createLogMessageObj
} from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import inspectionSpecificationConstants from '../constants/inspection-specification-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import inspectionSpecificationRepository from '../repositories/inspection-specification-repository.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: { FETCH_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID },
  TYPE_VALUES: { HARDWARE, SOFTWARE, BOTH }
} = inspectionSpecificationConstants;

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

class InspectionSpecificationService {
  /**
   * Fetches inspection specification details by purchase order part ID
   * @description Retrieves hardware and/or software test procedure specifications with results and documents
   * @param {Object} payload - The payload containing purchase order part ID and type
   * @param {number} payload.purchaseOrderPartId - The purchase order part detail ID
   * @param {string} payload.type - Type filter (hardware, software, both)
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} payload.rbacToken - RBAC token
   * @param {string} payload.authorization - Authorization token
   * @param {number} payload.roleId - Role ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Inspection specification records with details
   * @author Esakkiraja
   * @created 2025-11-15
   * @classification Confidential
   */
  async fetchInspectionSpecificationByGoodsInwardDetailId(
    payload,
    correlationId,
    db
  ) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const partLkId =
        await inspectionSpecificationRepository.findPartLkIdByGoodsInwardDetailId(
          payload,
          correlationId,
          db
        );
      let hardwareSpecResponse = [];
      let softwareSpecResponse = [];
      payload.partLkId = partLkId;
      if (payload.type === HARDWARE || payload.type === BOTH) {
        hardwareSpecResponse =
          await inspectionSpecificationRepository.findHardwareTestProcedureInspection(
            payload,
            correlationId,
            db
          );
      }
      if (payload.type === SOFTWARE || payload.type === BOTH) {
        softwareSpecResponse =
          await inspectionSpecificationRepository.findSoftwareTestProcedureInspection(
            payload,
            correlationId,
            db
          );
      }
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return [
        {
          hardware: hardwareSpecResponse ?? [],
          software: softwareSpecResponse ?? []
        }
      ];
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new InspectionSpecificationService();
