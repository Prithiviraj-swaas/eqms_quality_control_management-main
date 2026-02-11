/**
 * File Name: failure-type-service.js
 * Description: Service layer for Failure Type module
 * Author: Esakkiraja
 * Created Date: 2025-11-18
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import failureTypeConstants from '../constants/failure-type-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import failureTypeRepository from '../repositories/failure-type-repository.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: { FETCH_FAILURE_TYPE_LIST }
} = failureTypeConstants;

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

class FailureTypeService {
  /**
   * Fetches the list of failure types from the repository
   * @description Retrieves failure type data based on filter criteria
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of failure type records
   * @author Esakkiraja
   * @created 2025-11-18
   * @classification Confidential
   */
  fetchFailureTypeList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_FAILURE_TYPE_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const failureTypeResponse =
        await failureTypeRepository.findFailureTypeList(
          payload,
          correlationId,
          db
        );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return failureTypeResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
}

export default new FailureTypeService();

