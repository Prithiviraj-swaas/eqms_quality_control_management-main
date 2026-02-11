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
import inspectionHardwareResultConstants from '../constants/inspection-hardware-result-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import inspectionHardwareResultRepository from '../repositories/inspection-hardware-result-repository.js';
import { fetchFileDocument } from '../helpers/document-helper.js';
import initiateInspectionRepository from '../repositories/initiate-inspection-repository.js';
import initiateInspectionService from './initiate-inspection-service.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
const {
  MODULE_NAME,
  SERVICE_NAMES: {
    FETCH_INSPECTION_HARDWARE_RESULT_BY_ID,
    UPSERT_INSPECTION_HARDWARE_RESULT
  }
} = inspectionHardwareResultConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT }
  },
  INDEXES: { ZERO },
  CONDITIONS: { EMPTY_ARRAY_LENGTH }
} = commonConstants;

class InspectionHardwareResultService {
  /**
   * Upserts single hardware result with file handling
   * @description Creates or updates a single hardware test procedure inspection result
   * @param {Object} payload - The payload containing data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Created/updated hardware result
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async upsertInspectionHardwareResult(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      UPSERT_INSPECTION_HARDWARE_RESULT,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = {
        process: UPSERT,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const incomingInspectionPartDetailsId =
        await initiateInspectionRepository.findOrCreateIncomingInspectionPartDetails(
          {
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            goodsInwardDetailId: payload.goodsInwardDetailId,
            createdBy: payload.createdBy
          },
          correlationId,
          db
        );

      payload.incomingInspectionPartDetailsId = incomingInspectionPartDetailsId;
      payload = await initiateInspectionService.handleFilesProcessing(
        payload,
        correlationId
      );
      const hardwareResultId =
        await inspectionHardwareResultRepository.upsertInspectionHardwareResult(
          payload,
          correlationId,
          db
        );
      payload.hardwareResultId = hardwareResultId;
      if (payload.deleteFiles?.length > EMPTY_ARRAY_LENGTH) {
        await inspectionHardwareResultRepository.updateInspectionHardwareSupportingFilesStatus(
          payload,
          correlationId,
          db
        );
      }
      if (payload.documentUpload?.length > EMPTY_ARRAY_LENGTH) {
        await inspectionHardwareResultRepository.insertInspectionHardwareSupportingFiles(
          payload,
          correlationId,
          db
        );
      }

      // Clear draft data after successful upsertion
      await this.clearDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.INCOMING_INSPECTION,
        menuSlugConstants.CONTEXT_TYPES.HARDWARE,
        payload?.inspectionHardwareResultId || null
      );
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return true;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  async fetchInspectionHardwareResultById(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_INSPECTION_HARDWARE_RESULT_BY_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Check for draft data for this specific context instance
      const draftData = await this.checkDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.INCOMING_INSPECTION,
        menuSlugConstants.CONTEXT_TYPES.HARDWARE,
        payload?.inspectionHardwareResultId
      );

      if (draftData) {
        commonLoggerObj.message = END({
          process: FETCH,
          module: MODULE_NAME,
          type: SERVICE
        });
        logger.info(createLogMessageObj(commonLoggerObj));
        return draftData;
      }

      const hardwareResult =
        await inspectionHardwareResultRepository.findInspectionHardwareResultById(
          payload,
          correlationId,
          db
        );
      if (hardwareResult?.length > EMPTY_ARRAY_LENGTH) {
        if (hardwareResult[ZERO]?.documents?.length > EMPTY_ARRAY_LENGTH) {
          const fileIds = hardwareResult[ZERO].documents;
          hardwareResult[ZERO].documents = await fetchFileDocument({
            payload: {
              tenantKey: payload.tenantKey,
              orgId: payload.organizationId,
              authorization: payload.authorization,
              fileId: fileIds,
              rbacToken: payload.rbacToken,
              roleId: payload.roleId
            },
            correlationId,
            moduleName: MODULE_NAME
          });
        }
      }
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return hardwareResult;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new (withDraftManagement(InspectionHardwareResultService))();
