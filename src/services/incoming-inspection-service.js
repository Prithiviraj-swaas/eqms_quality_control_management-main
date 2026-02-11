/**
 * File Name: incoming-inspection-service.js
 * Description: Service layer for Incoming Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import {
  createCommonLoggerObj,
  createLogMessageObj
} from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import incomingInspectionConstants from '../constants/incoming-inspection-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import incomingInspectionRepository from '../repositories/incoming-inspection-repository.js';
import { fetchSecrets } from '../helpers/fetch-secrets-by-lambda.js';
import { decryptData } from '../utils/encryption.js';
import workflowActionService from './workflow-action-service.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: {
    FETCH_INCOMING_INSPECTION_LIST,
    FETCH_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID,
    FILTER_BY_WORKFLOW_STATUS
  },
  ERROR_MESSAGES: {
    ENCRYPTION_KEY_NOT_AVAILABLE,
    ENCRYPTION_KEY_RESOLUTION_FAILED,
    VENDOR_DECRYPTION_FAILED,
    UNKNOWN_ERROR_FALLBACK
  },
  CONTEXT_TYPE: { INCOMING_INSPECTION },
  KEYS
} = incomingInspectionConstants;

const {
  INFO,
  ERROR,
  COMMON_METHODS: { DECRYPTION }
} = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;
const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  INDEXES: { ZERO },
  CACHE: { CACHE_PREFIX },
  LAMBDA_CONFIG: { KMS_KEY_SUFFIX, TENANT_APP, TENANT_KEY },
  RESOURCE_TYPE: { DEK }
} = commonConstants;

class IncomingInspectionService {
  /**
   * Fetches list of incoming inspection records
   * @description Retrieves incoming inspection list with id, purchase order number, part number, and result id
   * @param {Object} payload - The payload containing filters
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.status - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of incoming inspection records
   * @author Dinesh
   * @created 2026-01-12
   * @classification Confidential
   */
  async fetchIncomingInspectionList(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_INCOMING_INSPECTION_LIST,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      let incomingInspectionResponse =
        await incomingInspectionRepository.findIncomingInspectionList(
          payload,
          correlationId,
          db
        );

      if (payload.workFlowStatus) {
        incomingInspectionResponse
        = await this.filterByWorkflowStatus(payload, incomingInspectionResponse, db, correlationId);
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return incomingInspectionResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Fetches a specific incoming inspection record by ID
   * @description Retrieves complete incoming inspection details with purchase order and part information
   * @param {Object} payload - The payload containing incoming inspection ID and purchase order ID
   * @param {number} payload.incomingInspectionId - The incoming inspection ID
   * @param {number} payload.purchaseOrderId - The purchase order ID
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Incoming inspection record with details
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  async fetchIncomingInspectionByPurchaseOrderId(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      let incomingInspectionResponse =
        await incomingInspectionRepository.findIncomingInspectionByPurchaseOrderId(
          payload,
          correlationId,
          db
        );

      if (incomingInspectionResponse.length > ZERO) {
        try {
          const cacheKey = `${CACHE_PREFIX}${payload.tenantKey}${KMS_KEY_SUFFIX}`;
          const loggerPayload = {
            correlationId,
            moduleName: MODULE_NAME,
            methodType: DECRYPTION
          };
          const secretResponse = await fetchSecrets(
            loggerPayload,
            payload.tenantKey,
            cacheKey,
            DEK,
            TENANT_APP,
            TENANT_KEY
          );
          const encryptionKey =
            secretResponse?.decryptedData ||
            secretResponse?.encryptionKey ||
            secretResponse?.key ||
            null;

          if (!encryptionKey) {
            throw new Error(ENCRYPTION_KEY_NOT_AVAILABLE);
          }

          incomingInspectionResponse = await Promise.all(
            incomingInspectionResponse.map(async (record) => {
              if (!record.vendor_name) {
                return record;
              }

              try {
                const decryptedName = await decryptData(
                  record.vendor_name,
                  encryptionKey,
                  loggerPayload
                );
                return { ...record, vendor_name: decryptedName };
              } catch (decryptError) {
                commonLoggerObj.type = ERROR;
                commonLoggerObj.message = `${VENDOR_DECRYPTION_FAILED}: ${
                  decryptError?.message || UNKNOWN_ERROR_FALLBACK
                }`;
                const decryptionLog = createLogMessageObj(commonLoggerObj);
                logger.error(decryptionLog);
                throw decryptError;
              }
            })
          );
        } catch (encryptionError) {
          commonLoggerObj.type = ERROR;
          commonLoggerObj.message = `${ENCRYPTION_KEY_RESOLUTION_FAILED}: ${
            encryptionError?.message || UNKNOWN_ERROR_FALLBACK
          }`;
          const encryptionLog = createLogMessageObj(commonLoggerObj);
          logger.error(encryptionLog);
          throw encryptionError;
        }
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return incomingInspectionResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  async filterByWorkflowStatus(payload, actualResponse, prisma, correlationId) {
    //logger init

    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FILTER_BY_WORKFLOW_STATUS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    //
    try {
      //------logger start--------//
      commonLoggerObj.message = START({
        action: FETCH,
        moduleName: FILTER_BY_WORKFLOW_STATUS,
        type: SERVICE
      });
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      let response;
      //--------------//
      payload.contextType = INCOMING_INSPECTION;
      payload.key = KEYS[INCOMING_INSPECTION];

      // First, get the active status ID using fetchIdUsingSlug
      const projectTypeRecord = await incomingInspectionRepository.fetchProjectTypeIdUsingSlug(
        payload,
        correlationId,
        prisma
      );

      if (!projectTypeRecord?.ref_id) {
        commonLoggerObj.type = ERROR;
        commonLoggerObj.message = 'Project type not found';
        const errLog = createLogMessageObj(commonLoggerObj);
        logger.error(errLog);
        throw new Error('Project type not found');
      }
      payload.contextId = projectTypeRecord.ref_id;
      const projectInstance = await workflowActionService.fetchAllTaskForProjectInstance(
        payload,
        correlationId
      );
      if (projectInstance.length > ZERO) {
        // Filter employees to return only approved ones
        response = await workflowActionService.filterApprovedData(
          actualResponse,
          payload,
          projectInstance,
          'incoming_inspection_results_id',
          correlationId
        );
      }
      //------logger end--------//
      commonLoggerObj.message = END({
        process: FETCH,
        moduleName: FILTER_BY_WORKFLOW_STATUS,
        type: SERVICE
      });
      const endLog = createLogMessageObj(MODULE_NAME, commonLoggerObj);
      logger.info(endLog);
      //--------------//
      return response;
    } catch (error) {
      //------logger error--------//
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new IncomingInspectionService();
