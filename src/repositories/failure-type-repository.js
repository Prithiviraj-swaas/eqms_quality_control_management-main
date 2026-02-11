/**
 * File Name: failure-type-repository.js
 * Description: Repository layer for Failure Type module
 * Author: Esakkiraja
 * Created Date: 2025-11-18
 * Classification: Confidential
 */

import baseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import failureTypeConstants from '../constants/failure-type-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { GetFailureTypeListResponseDTO } from '../DTOs/failure-type-dto.js';
import commonConstants from '../constants/common-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: { FIND_FAILURE_TYPE_LIST },
  MODELS: { FAILURE_TYPE_MODEL }
} = failureTypeConstants;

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

class FailureTypeRepository extends baseRepository {
  /**
   * Fetches a list of failure types based on the provided filters
   * @description Retrieves failure type data from the database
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
  findFailureTypeList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_FAILURE_TYPE_LIST,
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

      if (payload.status !== null) {
        whereCondition.status = payload.status;
      }

      const joins = {
        select: {
          id: true,
          failure_type: true,
          status: true
        }
      };

      const failureTypeList = await this.fetchAllRecord({
        prisma: db,
        model: FAILURE_TYPE_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const response =
        GetFailureTypeListResponseDTO.getFailureTypeListResponseDTO(
          failureTypeList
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

export default new FailureTypeRepository();
